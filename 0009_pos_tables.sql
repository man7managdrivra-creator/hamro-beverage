-- ============================================================================
-- HAMRO Beverage — 0009: POS sessions/transactions, refunds, returns
-- ============================================================================

create table pos_sessions (
  id uuid primary key default gen_random_uuid(),
  cashier_id uuid not null references profiles(id) on delete cascade,
  opening_cash numeric(10,2) not null default 0,
  closing_cash numeric(10,2),
  status pos_session_status not null default 'open',
  opened_at timestamptz not null default now(),
  closed_at timestamptz,
  notes text
);
create index idx_pos_sessions_cashier on pos_sessions(cashier_id);

create table pos_transactions (
  id uuid primary key default gen_random_uuid(),
  pos_session_id uuid not null references pos_sessions(id) on delete cascade,
  order_id uuid references orders(id) on delete set null,
  receipt_number text not null unique,
  payment_method payment_method_type not null,
  amount_tendered numeric(10,2),
  change_given numeric(10,2),
  created_at timestamptz not null default now()
);
create index idx_pos_transactions_session on pos_transactions(pos_session_id);

create table refunds (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  amount numeric(10,2) not null,
  reason text not null,
  status text not null default 'pending', -- pending | approved | rejected | completed
  processed_by uuid references profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table returns (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  rider_assignment_id uuid references rider_assignments(id) on delete set null,
  reason text not null,
  status text not null default 'pending', -- pending | restocked | disposed
  restocked boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
