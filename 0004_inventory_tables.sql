-- ============================================================================
-- HAMRO Beverage — 0004: Multi-location inventory
-- ============================================================================

create table inventory_locations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  type inventory_location_type not null,
  address text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table inventory_levels (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  variant_id uuid references product_variants(id) on delete cascade,
  location_id uuid not null references inventory_locations(id) on delete cascade,
  quantity integer not null default 0,
  reserved_quantity integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (product_id, variant_id, location_id)
);
create index idx_inventory_levels_product on inventory_levels(product_id);
create index idx_inventory_levels_location on inventory_levels(location_id);

create table inventory_movements (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  variant_id uuid references product_variants(id) on delete set null,
  location_id uuid not null references inventory_locations(id) on delete cascade,
  movement_type inventory_movement_type not null,
  quantity_change integer not null, -- positive = in, negative = out
  reference_type text, -- 'order' | 'pos_transaction' | 'transfer' | 'manual'
  reference_id uuid,
  reason text,
  performed_by uuid references profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create index idx_inventory_movements_product on inventory_movements(product_id);
create index idx_inventory_movements_location on inventory_movements(location_id);
create index idx_inventory_movements_reference on inventory_movements(reference_type, reference_id);

create table suppliers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  contact_person text,
  phone text,
  email text,
  address text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table purchase_orders (
  id uuid primary key default gen_random_uuid(),
  supplier_id uuid references suppliers(id) on delete set null,
  status text not null default 'draft', -- draft | ordered | received | cancelled
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table purchase_order_items (
  id uuid primary key default gen_random_uuid(),
  purchase_order_id uuid not null references purchase_orders(id) on delete cascade,
  product_id uuid not null references products(id) on delete cascade,
  quantity integer not null,
  unit_cost numeric(10,2) not null default 0
);
