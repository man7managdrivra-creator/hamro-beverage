-- ============================================================================
-- HAMRO Beverage — 0005: Delivery zones & customer addresses
-- ============================================================================

create table delivery_zones (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  delivery_fee numeric(10,2) not null default 0,
  cod_fee numeric(10,2) not null default 0,
  minimum_order numeric(10,2) not null default 1000,
  free_delivery_threshold numeric(10,2) not null default 1500,
  estimated_delivery_minutes integer not null default 45,
  is_open boolean not null default true,
  late_night_allowed boolean not null default false,
  prepaid_only_after time, -- e.g. '22:00' — after this time, COD disabled in this zone
  max_orders_per_day integer,
  boundary_note text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table customer_addresses (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references customers(id) on delete cascade,
  label text default 'Home',
  recipient_name text not null,
  phone text not null,
  zone_id uuid references delivery_zones(id) on delete set null,
  full_address text not null,
  landmark text,
  building_name text,
  floor_apartment text,
  map_link text,
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_customer_addresses_customer on customer_addresses(customer_id);

alter table customers
  add constraint fk_customers_default_address
  foreign key (default_address_id) references customer_addresses(id) on delete set null;
