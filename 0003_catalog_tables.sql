-- ============================================================================
-- HAMRO Beverage — 0003: Catalog (categories, brands, products, variants)
-- ============================================================================

create table categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  parent_id uuid references categories(id) on delete set null,
  image_url text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_categories_slug on categories(slug);

create table brands (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  logo_url text,
  country_of_origin text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_brands_slug on brands(slug);

create table products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  sku text unique,
  barcode text unique,
  brand_id uuid references brands(id) on delete set null,
  category_id uuid references categories(id) on delete set null,
  description text,
  tasting_notes text,
  ingredients text,
  serving_suggestions text,
  country_of_origin text,
  bottle_size_ml integer,
  abv_percentage numeric(4,1),
  mrp numeric(10,2) not null default 0,
  selling_price numeric(10,2) not null default 0,
  cost_price numeric(10,2) not null default 0, -- never exposed to customers
  is_premium boolean not null default false,
  is_limited boolean not null default false,
  status product_status not null default 'draft',
  low_stock_threshold integer not null default 5,
  allow_negative_stock boolean not null default false,
  meta_title text,
  meta_description text,
  is_archived boolean not null default false, -- soft-delete flag; never hard-delete if ordered
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_products_slug on products(slug);
create index idx_products_sku on products(sku);
create index idx_products_barcode on products(barcode);
create index idx_products_category on products(category_id);
create index idx_products_brand on products(brand_id);
create index idx_products_status on products(status);

create table product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  url text not null,
  alt_text text,
  sort_order integer not null default 0,
  is_primary boolean not null default false,
  created_at timestamptz not null default now()
);
create index idx_product_images_product on product_images(product_id);

create table product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  name text not null, -- e.g. "6-pack", "1 Litre"
  sku text unique,
  barcode text unique,
  price_override numeric(10,2),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_product_variants_product on product_variants(product_id);

create table product_attributes (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  key text not null,
  value text not null
);
create index idx_product_attributes_product on product_attributes(product_id);
