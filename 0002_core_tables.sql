-- ============================================================================
-- HAMRO Beverage — 0002: Core identity tables (profiles, roles, customers, staff, riders)
-- ============================================================================

-- One row per auth.users entry (customers AND staff both get a profile)
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  phone text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_profiles_phone on profiles(phone);

-- Role assignment. A user usually has exactly one role, kept separate from
-- profiles so ownership of "who can do what" is auditable on its own.
create table user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  role app_role not null default 'customer',
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
create index idx_user_roles_user on user_roles(user_id);
create index idx_user_roles_role on user_roles(role);

-- Customer-specific fields
create table customers (
  id uuid primary key references profiles(id) on delete cascade,
  date_of_birth date,
  age_verified_at timestamptz,
  loyalty_points integer not null default 0,
  default_address_id uuid, -- fk added after customer_addresses exists
  marketing_opt_in boolean not null default false,
  is_blocked boolean not null default false,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Staff-specific fields (owner/manager/cashier/packer/viewer)
create table staff_members (
  id uuid primary key references profiles(id) on delete cascade,
  employee_code text unique,
  role app_role not null,
  is_active boolean not null default true,
  hired_at date default current_date,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_staff_role on staff_members(role);

-- Riders (also staff, but with delivery-specific fields)
create table riders (
  id uuid primary key references profiles(id) on delete cascade,
  vehicle_type text,
  license_number text,
  phone text not null,
  is_active boolean not null default true,
  current_shift_started_at timestamptz,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
