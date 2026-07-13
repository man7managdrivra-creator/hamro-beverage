-- ============================================================================
-- HAMRO Beverage — 0011: Row Level Security
-- Roles: owner, manager, cashier, packer, rider, viewer, customer
-- ============================================================================

alter table profiles enable row level security;
alter table user_roles enable row level security;
alter table customers enable row level security;
alter table staff_members enable row level security;
alter table riders enable row level security;
alter table categories enable row level security;
alter table brands enable row level security;
alter table products enable row level security;
alter table product_images enable row level security;
alter table product_variants enable row level security;
alter table product_attributes enable row level security;
alter table inventory_locations enable row level security;
alter table inventory_levels enable row level security;
alter table inventory_movements enable row level security;
alter table suppliers enable row level security;
alter table purchase_orders enable row level security;
alter table purchase_order_items enable row level security;
alter table delivery_zones enable row level security;
alter table customer_addresses enable row level security;
alter table carts enable row level security;
alter table cart_items enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table order_status_history enable row level security;
alter table payments enable row level security;
alter table rider_assignments enable row level security;
alter table promotions enable row level security;
alter table promotion_rules enable row level security;
alter table coupons enable row level security;
alter table coupon_redemptions enable row level security;
alter table store_settings enable row level security;
alter table homepage_sections enable row level security;
alter table banners enable row level security;
alter table notifications enable row level security;
alter table activity_logs enable row level security;
alter table pos_sessions enable row level security;
alter table pos_transactions enable row level security;
alter table refunds enable row level security;
alter table returns enable row level security;

-- ---------------------------------------------------------------------------
-- profiles / user_roles / customers — self-service + staff visibility
-- ---------------------------------------------------------------------------
create policy "profiles: self read" on profiles for select using (id = auth.uid());
create policy "profiles: staff read all" on profiles for select using (is_staff());
create policy "profiles: self update" on profiles for update using (id = auth.uid());
create policy "profiles: self insert" on profiles for insert with check (id = auth.uid());

create policy "user_roles: self read" on user_roles for select using (user_id = auth.uid());
create policy "user_roles: owner/manager read all" on user_roles for select using (has_role(array['owner','manager']::app_role[]));
create policy "user_roles: owner manage" on user_roles for all using (has_role(array['owner']::app_role[])) with check (has_role(array['owner']::app_role[]));

create policy "customers: self read" on customers for select using (id = auth.uid());
create policy "customers: self update" on customers for update using (id = auth.uid());
create policy "customers: self insert" on customers for insert with check (id = auth.uid());
create policy "customers: staff read" on customers for select using (is_staff());
create policy "customers: staff update" on customers for update using (has_role(array['owner','manager','cashier']::app_role[]));

-- staff_members / riders — never exposed to customers
create policy "staff_members: staff read" on staff_members for select using (is_staff());
create policy "staff_members: owner/manager manage" on staff_members for all
  using (has_role(array['owner','manager']::app_role[])) with check (has_role(array['owner','manager']::app_role[]));

create policy "riders: self read" on riders for select using (id = auth.uid());
create policy "riders: staff read" on riders for select using (is_staff());
create policy "riders: owner/manager manage" on riders for all
  using (has_role(array['owner','manager']::app_role[])) with check (has_role(array['owner','manager']::app_role[]));
create policy "riders: self update shift" on riders for update using (id = auth.uid());

-- ---------------------------------------------------------------------------
-- Catalog — public read of published items, staff manage
-- ---------------------------------------------------------------------------
create policy "categories: public read active" on categories for select using (is_active = true or is_staff());
create policy "categories: staff manage" on categories for all
  using (has_role(array['owner','manager']::app_role[])) with check (has_role(array['owner','manager']::app_role[]));

create policy "brands: public read active" on brands for select using (is_active = true or is_staff());
create policy "brands: staff manage" on brands for all
  using (has_role(array['owner','manager']::app_role[])) with check (has_role(array['owner','manager']::app_role[]));

create policy "products: public read published" on products for select
  using (status = 'published' and is_archived = false);
create policy "products: staff read all" on products for select using (is_staff());
create policy "products: owner/manager manage" on products for all
  using (has_role(array['owner','manager']::app_role[])) with check (has_role(array['owner','manager']::app_role[]));
-- Packers may update stock-adjacent fields via inventory tables only — no direct
-- price edits: enforced at application layer + by only granting packers UPDATE
-- through a restricted view/RPC in production. Base policy keeps packers read-only.
create policy "products: packer read" on products for select using (has_role(array['packer']::app_role[]));

create policy "product_images: public read" on product_images for select using (true);
create policy "product_images: staff manage" on product_images for all
  using (has_role(array['owner','manager']::app_role[])) with check (has_role(array['owner','manager']::app_role[]));

create policy "product_variants: public read active" on product_variants for select using (is_active = true or is_staff());
create policy "product_variants: staff manage" on product_variants for all
  using (has_role(array['owner','manager']::app_role[])) with check (has_role(array['owner','manager']::app_role[]));

create policy "product_attributes: public read" on product_attributes for select using (true);
create policy "product_attributes: staff manage" on product_attributes for all
  using (has_role(array['owner','manager']::app_role[])) with check (has_role(array['owner','manager']::app_role[]));

-- ---------------------------------------------------------------------------
-- Inventory — staff only, cost/quantity never exposed to customers
-- ---------------------------------------------------------------------------
create policy "inventory_locations: staff read" on inventory_locations for select using (is_staff());
create policy "inventory_locations: owner/manager manage" on inventory_locations for all
  using (has_role(array['owner','manager']::app_role[])) with check (has_role(array['owner','manager']::app_role[]));

create policy "inventory_levels: staff read" on inventory_levels for select using (is_staff());
create policy "inventory_levels: owner/manager/cashier write" on inventory_levels for all
  using (has_role(array['owner','manager','cashier']::app_role[])) with check (has_role(array['owner','manager','cashier']::app_role[]));
create policy "inventory_levels: packer read" on inventory_levels for select using (has_role(array['packer']::app_role[]));

create policy "inventory_movements: staff read" on inventory_movements for select using (is_staff());
create policy "inventory_movements: owner/manager/cashier insert" on inventory_movements for insert
  with check (has_role(array['owner','manager','cashier']::app_role[]));

create policy "suppliers: staff read" on suppliers for select using (is_staff());
create policy "suppliers: owner/manager manage" on suppliers for all
  using (has_role(array['owner','manager']::app_role[])) with check (has_role(array['owner','manager']::app_role[]));

create policy "purchase_orders: staff read" on purchase_orders for select using (is_staff());
create policy "purchase_orders: owner/manager manage" on purchase_orders for all
  using (has_role(array['owner','manager']::app_role[])) with check (has_role(array['owner','manager']::app_role[]));
create policy "purchase_order_items: staff read" on purchase_order_items for select using (is_staff());
create policy "purchase_order_items: owner/manager manage" on purchase_order_items for all
  using (has_role(array['owner','manager']::app_role[])) with check (has_role(array['owner','manager']::app_role[]));

-- ---------------------------------------------------------------------------
-- Delivery zones — public read (needed at checkout), staff manage
-- ---------------------------------------------------------------------------
create policy "delivery_zones: public read active" on delivery_zones for select using (is_active = true or is_staff());
create policy "delivery_zones: owner/manager manage" on delivery_zones for all
  using (has_role(array['owner','manager']::app_role[])) with check (has_role(array['owner','manager']::app_role[]));

create policy "customer_addresses: self manage" on customer_addresses for all
  using (customer_id = auth.uid()) with check (customer_id = auth.uid());
create policy "customer_addresses: staff read" on customer_addresses for select using (is_staff());

-- ---------------------------------------------------------------------------
-- Carts — self (customer) or guest via session_id handled at app layer using
-- the service-role key for guest carts (no auth.uid() for anonymous users).
-- ---------------------------------------------------------------------------
create policy "carts: self manage" on carts for all
  using (customer_id = auth.uid()) with check (customer_id = auth.uid());
create policy "cart_items: self manage" on cart_items for all
  using (exists (select 1 from carts where carts.id = cart_items.cart_id and carts.customer_id = auth.uid()))
  with check (exists (select 1 from carts where carts.id = cart_items.cart_id and carts.customer_id = auth.uid()));

-- ---------------------------------------------------------------------------
-- Orders — customers see only their own; riders see only assigned orders;
-- packers see the packing queue; cashiers/managers/owners see everything.
-- ---------------------------------------------------------------------------
create policy "orders: customer read own" on orders for select using (customer_id = auth.uid());
create policy "orders: customer insert own" on orders for insert with check (customer_id = auth.uid() or customer_id is null);
create policy "orders: staff read all" on orders for select
  using (has_role(array['owner','manager','cashier','packer','viewer']::app_role[]));
create policy "orders: rider read assigned" on orders for select using (
  exists (select 1 from rider_assignments ra where ra.order_id = orders.id and ra.rider_id = auth.uid())
);
create policy "orders: owner/manager/cashier manage" on orders for update
  using (has_role(array['owner','manager','cashier']::app_role[]));
create policy "orders: packer update status only" on orders for update
  using (has_role(array['packer']::app_role[]));

create policy "order_items: visible with parent order" on order_items for select using (
  exists (
    select 1 from orders o where o.id = order_items.order_id and (
      o.customer_id = auth.uid()
      or is_staff()
      or exists (select 1 from rider_assignments ra where ra.order_id = o.id and ra.rider_id = auth.uid())
    )
  )
);
create policy "order_items: staff insert" on order_items for insert with check (
  exists (select 1 from orders o where o.id = order_items.order_id and (o.customer_id = auth.uid() or is_staff()))
);

create policy "order_status_history: visible with parent order" on order_status_history for select using (
  exists (
    select 1 from orders o where o.id = order_status_history.order_id and (
      o.customer_id = auth.uid() or is_staff()
      or exists (select 1 from rider_assignments ra where ra.order_id = o.id and ra.rider_id = auth.uid())
    )
  )
);

create policy "payments: staff read" on payments for select using (is_staff());
create policy "payments: customer read own" on payments for select using (
  exists (select 1 from orders o where o.id = payments.order_id and o.customer_id = auth.uid())
);
create policy "payments: owner/manager/cashier manage" on payments for all
  using (has_role(array['owner','manager','cashier']::app_role[])) with check (has_role(array['owner','manager','cashier']::app_role[]));

create policy "rider_assignments: rider read own" on rider_assignments for select using (rider_id = auth.uid());
create policy "rider_assignments: staff read" on rider_assignments for select using (is_staff());
create policy "rider_assignments: rider update own" on rider_assignments for update using (rider_id = auth.uid());
create policy "rider_assignments: owner/manager manage" on rider_assignments for all
  using (has_role(array['owner','manager']::app_role[])) with check (has_role(array['owner','manager']::app_role[]));

-- ---------------------------------------------------------------------------
-- Promotions / coupons — public reads active+auto-apply, staff manage
-- ---------------------------------------------------------------------------
create policy "promotions: public read active" on promotions for select using (is_active = true or is_staff());
create policy "promotions: owner/manager manage" on promotions for all
  using (has_role(array['owner','manager']::app_role[])) with check (has_role(array['owner','manager']::app_role[]));
create policy "promotion_rules: public read" on promotion_rules for select using (true);
create policy "promotion_rules: owner/manager manage" on promotion_rules for all
  using (has_role(array['owner','manager']::app_role[])) with check (has_role(array['owner','manager']::app_role[]));

create policy "coupons: public read active" on coupons for select using (is_active = true or is_staff());
create policy "coupons: owner/manager manage" on coupons for all
  using (has_role(array['owner','manager']::app_role[])) with check (has_role(array['owner','manager']::app_role[]));
create policy "coupon_redemptions: self read" on coupon_redemptions for select using (customer_id = auth.uid() or is_staff());
create policy "coupon_redemptions: insert own" on coupon_redemptions for insert with check (customer_id = auth.uid() or is_staff());

-- ---------------------------------------------------------------------------
-- Store settings / content — public read of non-sensitive keys only.
-- Payment credential keys (esewa_secret, khalti_secret, etc.) are namespaced
-- "secret_*" and excluded from the public policy; only server code using the
-- service-role key may read those.
-- ---------------------------------------------------------------------------
create policy "store_settings: public read non-secret" on store_settings for select
  using (key not like 'secret_%');
create policy "store_settings: owner read all" on store_settings for select using (has_role(array['owner','manager']::app_role[]));
create policy "store_settings: owner manage" on store_settings for all
  using (has_role(array['owner','manager']::app_role[])) with check (has_role(array['owner','manager']::app_role[]));

create policy "homepage_sections: public read active" on homepage_sections for select using (is_active = true or is_staff());
create policy "homepage_sections: owner/manager manage" on homepage_sections for all
  using (has_role(array['owner','manager']::app_role[])) with check (has_role(array['owner','manager']::app_role[]));

create policy "banners: public read active" on banners for select using (is_active = true or is_staff());
create policy "banners: owner/manager manage" on banners for all
  using (has_role(array['owner','manager']::app_role[])) with check (has_role(array['owner','manager']::app_role[]));

-- ---------------------------------------------------------------------------
-- Notifications / activity log — staff only
-- ---------------------------------------------------------------------------
create policy "notifications: recipient read" on notifications for select using (
  recipient_id = auth.uid() or (recipient_role is not null and recipient_role = auth_role()) or has_role(array['owner']::app_role[])
);
create policy "notifications: recipient update read-flag" on notifications for update using (
  recipient_id = auth.uid() or (recipient_role is not null and recipient_role = auth_role())
);
create policy "notifications: system insert" on notifications for insert with check (true);

create policy "activity_logs: staff read" on activity_logs for select using (is_staff());
create policy "activity_logs: staff insert" on activity_logs for insert with check (is_staff());

-- ---------------------------------------------------------------------------
-- POS — cashiers operate their own sessions; owners/managers see all
-- ---------------------------------------------------------------------------
create policy "pos_sessions: cashier own" on pos_sessions for all
  using (cashier_id = auth.uid() or has_role(array['owner','manager']::app_role[]))
  with check (cashier_id = auth.uid() or has_role(array['owner','manager']::app_role[]));

create policy "pos_transactions: staff read" on pos_transactions for select using (is_staff());
create policy "pos_transactions: cashier insert" on pos_transactions for insert
  with check (has_role(array['owner','manager','cashier']::app_role[]));

create policy "refunds: staff read" on refunds for select using (is_staff());
create policy "refunds: owner/manager manage" on refunds for all
  using (has_role(array['owner','manager']::app_role[])) with check (has_role(array['owner','manager']::app_role[]));

create policy "returns: staff read" on returns for select using (is_staff());
create policy "returns: owner/manager/packer manage" on returns for all
  using (has_role(array['owner','manager','packer']::app_role[])) with check (has_role(array['owner','manager','packer']::app_role[]));
