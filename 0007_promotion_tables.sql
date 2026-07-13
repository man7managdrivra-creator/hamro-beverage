-- ============================================================================
-- HAMRO Beverage — 0007: Promotions, Rules, Coupons
-- ============================================================================

create table promotions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  type promotion_type not null,
  description text,
  discount_percentage numeric(5,2),
  discount_amount numeric(10,2),
  buy_x integer,
  get_y integer,
  bundle_price numeric(10,2),
  min_spend numeric(10,2),
  max_discount numeric(10,2),
  start_at timestamptz,
  end_at timestamptz,
  daily_limit integer,
  total_redemption_limit integer,
  per_customer_limit integer,
  stackable boolean not null default false,
  auto_apply boolean not null default true,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_promotions_active on promotions(is_active);

create table promotion_rules (
  id uuid primary key default gen_random_uuid(),
  promotion_id uuid not null references promotions(id) on delete cascade,
  rule_type promotion_rule_type not null,
  rule_value text not null, -- category id / brand id / product id / zone id / payment method string
  created_at timestamptz not null default now()
);
create index idx_promotion_rules_promotion on promotion_rules(promotion_id);

create table coupons (
  id uuid primary key default gen_random_uuid(),
  promotion_id uuid references promotions(id) on delete cascade,
  code text not null unique,
  description text,
  is_active boolean not null default true,
  usage_limit integer,
  used_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_coupons_code on coupons(code);

create table coupon_redemptions (
  id uuid primary key default gen_random_uuid(),
  coupon_id uuid not null references coupons(id) on delete cascade,
  order_id uuid not null references orders(id) on delete cascade,
  customer_id uuid references customers(id) on delete set null,
  redeemed_at timestamptz not null default now()
);
create index idx_coupon_redemptions_coupon on coupon_redemptions(coupon_id);
