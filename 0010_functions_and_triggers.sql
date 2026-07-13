-- ============================================================================
-- HAMRO Beverage — 0010: Functions & Triggers
-- ============================================================================

-- Generic updated_at bump ----------------------------------------------------
create or replace function set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
declare t text;
begin
  for t in
    select unnest(array[
      'profiles','customers','staff_members','riders','categories','brands','products',
      'product_variants','inventory_locations','inventory_levels','delivery_zones',
      'customer_addresses','carts','cart_items','orders','payments','rider_assignments',
      'promotions','coupons','homepage_sections','banners','pos_transactions','refunds','returns',
      'suppliers','purchase_orders'
    ])
  loop
    execute format(
      'create trigger trg_set_updated_at before update on %I for each row execute function set_updated_at();', t
    );
  end loop;
end $$;

-- Helper: role of the currently authenticated user (used heavily by RLS) ----
create or replace function auth_role()
returns app_role language sql stable as $$
  select role from user_roles where user_id = auth.uid() order by
    case role
      when 'owner' then 1 when 'manager' then 2 when 'cashier' then 3
      when 'packer' then 4 when 'rider' then 5 when 'viewer' then 6 else 7
    end
  limit 1;
$$;

create or replace function is_staff()
returns boolean language sql stable as $$
  select exists (
    select 1 from user_roles
    where user_id = auth.uid() and role in ('owner','manager','cashier','packer','rider','viewer')
  );
$$;

create or replace function has_role(roles app_role[])
returns boolean language sql stable as $$
  select exists (
    select 1 from user_roles where user_id = auth.uid() and role = any(roles)
  );
$$;

-- Order number generator: HB-YYYYMMDD-#### -----------------------------------
create sequence if not exists order_number_seq;

create or replace function generate_order_number()
returns text language plpgsql as $$
declare
  seq_val bigint;
begin
  seq_val := nextval('order_number_seq');
  return 'HB-' || to_char(now(), 'YYYYMMDD') || '-' || lpad(seq_val::text, 4, '0');
end;
$$;

create or replace function set_order_number()
returns trigger language plpgsql as $$
begin
  if new.order_number is null or new.order_number = '' then
    new.order_number := generate_order_number();
  end if;
  return new;
end;
$$;

create trigger trg_set_order_number before insert on orders
  for each row execute function set_order_number();

-- Log every order status change into order_status_history --------------------
create or replace function log_order_status_change()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if (tg_op = 'INSERT') then
    insert into order_status_history (order_id, status, changed_by)
    values (new.id, new.status, auth.uid());
  elsif (new.status is distinct from old.status) then
    insert into order_status_history (order_id, status, changed_by)
    values (new.id, new.status, auth.uid());
  end if;
  return new;
end;
$$;

create trigger trg_log_order_status_insert after insert on orders
  for each row execute function log_order_status_change();
create trigger trg_log_order_status_update after update on orders
  for each row execute function log_order_status_change();

-- Inventory helpers -----------------------------------------------------------
-- Reserve stock for a product at a location; raises if insufficient and
-- negative stock isn't explicitly allowed on the product.
create or replace function reserve_inventory(
  p_product_id uuid, p_variant_id uuid, p_location_id uuid,
  p_quantity integer, p_reference_type text, p_reference_id uuid
) returns void language plpgsql security definer set search_path = public as $$
declare
  available integer;
  allow_negative boolean;
begin
  select allow_negative_stock into allow_negative from products where id = p_product_id;

  select (quantity - reserved_quantity) into available
  from inventory_levels
  where product_id = p_product_id
    and location_id = p_location_id
    and coalesce(variant_id::text,'') = coalesce(p_variant_id::text,'');

  if available is null then
    if not allow_negative then
      raise exception 'No inventory record for product % at location %', p_product_id, p_location_id;
    end if;
  elsif available < p_quantity and not allow_negative then
    raise exception 'Insufficient stock: only % available', available;
  end if;

  update inventory_levels
    set reserved_quantity = reserved_quantity + p_quantity
  where product_id = p_product_id
    and location_id = p_location_id
    and coalesce(variant_id::text,'') = coalesce(p_variant_id::text,'');

  insert into inventory_movements (product_id, variant_id, location_id, movement_type, quantity_change, reference_type, reference_id, reason, performed_by)
  values (p_product_id, p_variant_id, p_location_id, 'reservation', -p_quantity, p_reference_type, p_reference_id, 'Order reservation', auth.uid());
end;
$$;

-- Release a previous reservation (order cancelled before fulfilment)
create or replace function release_inventory(
  p_product_id uuid, p_variant_id uuid, p_location_id uuid,
  p_quantity integer, p_reference_type text, p_reference_id uuid
) returns void language plpgsql security definer set search_path = public as $$
begin
  update inventory_levels
    set reserved_quantity = greatest(0, reserved_quantity - p_quantity)
  where product_id = p_product_id
    and location_id = p_location_id
    and coalesce(variant_id::text,'') = coalesce(p_variant_id::text,'');

  insert into inventory_movements (product_id, variant_id, location_id, movement_type, quantity_change, reference_type, reference_id, reason, performed_by)
  values (p_product_id, p_variant_id, p_location_id, 'release', p_quantity, p_reference_type, p_reference_id, 'Reservation released', auth.uid());
end;
$$;

-- Finalize a sale: deduct real quantity + clear the reservation
create or replace function commit_inventory_sale(
  p_product_id uuid, p_variant_id uuid, p_location_id uuid,
  p_quantity integer, p_reference_type text, p_reference_id uuid
) returns void language plpgsql security definer set search_path = public as $$
begin
  update inventory_levels
    set quantity = quantity - p_quantity,
        reserved_quantity = greatest(0, reserved_quantity - p_quantity)
  where product_id = p_product_id
    and location_id = p_location_id
    and coalesce(variant_id::text,'') = coalesce(p_variant_id::text,'');

  insert into inventory_movements (product_id, variant_id, location_id, movement_type, quantity_change, reference_type, reference_id, reason, performed_by)
  values (p_product_id, p_variant_id, p_location_id, 'sale', -p_quantity, p_reference_type, p_reference_id, 'Sale committed', auth.uid());
end;
$$;

-- Return stock to a location (failed delivery / refused / cancelled)
create or replace function return_inventory(
  p_product_id uuid, p_variant_id uuid, p_location_id uuid,
  p_quantity integer, p_reference_type text, p_reference_id uuid, p_reason text
) returns void language plpgsql security definer set search_path = public as $$
begin
  update inventory_levels
    set quantity = quantity + p_quantity
  where product_id = p_product_id
    and location_id = p_location_id
    and coalesce(variant_id::text,'') = coalesce(p_variant_id::text,'');

  insert into inventory_movements (product_id, variant_id, location_id, movement_type, quantity_change, reference_type, reference_id, reason, performed_by)
  values (p_product_id, p_variant_id, p_location_id, 'return', p_quantity, p_reference_type, p_reference_id, p_reason, auth.uid());
end;
$$;

-- Auto-notify staff + flag when stock drops at/under threshold ---------------
create or replace function check_low_stock()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  threshold integer;
  pname text;
begin
  select low_stock_threshold, name into threshold, pname from products where id = new.product_id;
  if new.quantity <= threshold then
    insert into notifications (recipient_role, type, title, message, data)
    values ('manager', 'low_stock', 'Low stock alert',
      pname || ' is low on stock (' || new.quantity || ' left)',
      jsonb_build_object('product_id', new.product_id, 'location_id', new.location_id, 'quantity', new.quantity));
  end if;
  return new;
end;
$$;

create trigger trg_check_low_stock after update of quantity on inventory_levels
  for each row execute function check_low_stock();

-- New-order notification for the admin dashboard bell ------------------------
create or replace function notify_new_order()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into notifications (recipient_role, type, title, message, data)
  values ('manager', 'new_order', 'New order received',
    'Order ' || new.order_number || ' — NPR ' || new.total_amount,
    jsonb_build_object('order_id', new.id, 'order_number', new.order_number, 'total', new.total_amount));
  return new;
end;
$$;

create trigger trg_notify_new_order after insert on orders
  for each row execute function notify_new_order();
