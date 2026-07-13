-- ============================================================================
-- HAMRO Beverage — 0008: Store settings, homepage content, notifications, audit log
-- ============================================================================

-- Flexible key/value settings store — every "Admin editable" business rule in
-- the spec lives here so nothing is hard-coded in application code.
create table store_settings (
  key text primary key,
  value jsonb not null,
  description text,
  updated_by uuid references profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);

create table homepage_sections (
  id uuid primary key default gen_random_uuid(),
  section_key text not null unique, -- 'hero' | 'best_sellers' | 'new_arrivals' | ...
  title text,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  config jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table banners (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  image_url text not null,
  mobile_image_url text,
  link_url text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_role app_role,
  recipient_id uuid references profiles(id) on delete cascade,
  type text not null, -- 'new_order' | 'low_stock' | 'delivery_failed' | ...
  title text not null,
  message text,
  data jsonb default '{}'::jsonb,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
create index idx_notifications_recipient on notifications(recipient_id);
create index idx_notifications_role on notifications(recipient_role);

create table activity_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references profiles(id) on delete set null,
  actor_role app_role,
  action text not null, -- 'product.update' | 'order.status_change' | 'settings.update' | ...
  entity_type text not null,
  entity_id uuid,
  metadata jsonb default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index idx_activity_logs_entity on activity_logs(entity_type, entity_id);
create index idx_activity_logs_actor on activity_logs(actor_id);
