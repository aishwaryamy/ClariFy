create extension if not exists "pgcrypto";

create table if not exists profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique,
  monthly_income numeric(12,2),
  current_balance numeric(12,2),
  buffer numeric(12,2) default 0,
  next_paycheck date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists linked_accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  provider text not null check (provider in ('plaid', 'financekit')),
  external_account_id text not null,
  institution_name text not null,
  account_name text not null,
  mask text,
  account_type text not null,
  current_balance numeric(12,2),
  available_balance numeric(12,2),
  currency_code text default 'USD',
  last_synced_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (provider, external_account_id)
);

create table if not exists transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  linked_account_id uuid references linked_accounts(id) on delete cascade,
  provider text not null check (provider in ('plaid', 'financekit')),
  external_transaction_id text not null,
  posted_at date not null,
  amount numeric(12,2) not null,
  currency_code text default 'USD',
  merchant_name text,
  description text not null,
  category_primary text,
  category_detailed text,
  is_pending boolean not null default false,
  raw_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (provider, external_transaction_id)
);

create table if not exists recurring_bills (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  linked_account_id uuid references linked_accounts(id) on delete set null,
  merchant_name text not null,
  expected_amount numeric(12,2) not null,
  cadence text not null check (cadence in ('weekly', 'biweekly', 'monthly', 'quarterly', 'annual')),
  next_expected_date date,
  confidence numeric(4,3) not null default 0.5,
  source text not null check (source in ('manual', 'detected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  name text not null,
  monthly_amount numeric(12,2) not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists paychecks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  source text not null check (source in ('manual', 'detected')),
  cadence text not null check (cadence in ('weekly', 'biweekly', 'semi_monthly', 'monthly', 'irregular')),
  next_paycheck date,
  expected_amount numeric(12,2),
  confidence numeric(4,3) not null default 0.5,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists daily_snapshots (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  snapshot_date date not null,
  safe_to_spend numeric(12,2) not null,
  reserved_for_bills numeric(12,2) not null,
  reserved_for_goals numeric(12,2) not null,
  current_balance numeric(12,2) not null,
  created_at timestamptz not null default now(),
  unique (user_id, snapshot_date)
);
