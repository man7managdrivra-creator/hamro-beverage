-- ============================================================================
-- HAMRO Beverage — 0006: Carts, Orders, Payments, Rider Assignments
-- ============================================================================

create table carts (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references customers(id) on delete cascade,
  session_id text, -- guest cart identifier (cookie-based)
  status text not null default 'active', -- active | converted | abandoned
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_carts_customer on carts(customer_id);
create index idx_carts_session on carts(session_id);

create table cart_items (
  id uuid primary key default gen_random_uuid(),
  cart_id uuid not null references carts(id) on delete cascade,
  product_id uuid not null references products(id) on delete cascade,
  variant_id uuid references product_variants(id) on delete set null,
  quantity integer not null check (quantity > 0),
  unit_price numeric(10,2) not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (cart_id, product_id, variant_id)
);

create table orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  customer_id uuid references customers(id) on delete set null,
  guest_name text,
  guest_phone text,
  guest_email text,
  recipient_name text not null,
  recipient_phone text not null,
  delivery_zone_id uuid references delivery_zones(id) on delete set null,
  address_snapshot jsonb not null default '{}'::jsonb,
  delivery_instructions text,
  preferred_delivery_time text,
  call_before_delivery boolean not null default false,
  age_confirmed boolean not null default false,
  recipient_age_confirmed boolean not null default false,
  id_verification_required boolean not null default true,
  subtotal numeric(10,2) not null default 0,
  discount_amount numeric(10,2) not null default 0,
  delivery_fee numeric(10,2) not null default 0,
  cod_fee numeric(10,2) not null default 0,
  total_amount numeric(10,2) not null default 0,
  coupon_code text,
  payment_method payment_method_type not null default 'cod',
  payment_status payment_status_type not null default 'unpaid',
  status order_status not null default 'new_order',
  source order_source not null default 'online',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_orders_order_number on orders(order_number);
create index idx_orders_customer on orders(customer_id);
create index idx_orders_status on orders(status);
create index idx_orders_phone on orders(recipient_phone);
create index idx_orders_created_at on orders(created_at desc);

create table order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  product_id uuid references products(id) on delete set null,
  variant_id uuid references product_variants(id) on delete set null,
  product_name_snapshot text not null,
  unit_price numeric(10,2) not null,
  quantity integer not null check (quantity > 0),
  line_total numeric(10,2) not null
);
create index idx_order_items_order on order_items(order_id);

create table order_status_history (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  status order_status not null,
  note text,
  changed_by uuid references profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create index idx_order_status_history_order on order_status_history(order_id);

create table payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  method payment_method_type not null,
  provider text,
  amount numeric(10,2) not null,
  status payment_status_type not null default 'pending',
  transaction_reference text,
  raw_response jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_payments_order on payments(order_id);

create table rider_assignments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  rider_id uuid not null references riders(id) on delete cascade,
  assigned_at timestamptz not null default now(),
  status rider_assignment_status not null default 'assigned',
  cash_collected numeric(10,2),
  refusal_reason text,
  notes text,
  delivered_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_rider_assignments_order on rider_assignments(order_id);
create index idx_rider_assignments_rider on rider_assignments(rider_id);
