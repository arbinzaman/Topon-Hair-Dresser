-- ============================================================================
-- TOPON HAIR DRESSER — Mini-ERP: Income, Expense & Staff Salary Management
-- Run after 0001_initial_schema.sql and 0002_seed_data.sql
-- Security: Strictly Admin-only Row Level Security (public has ZERO access)
-- ============================================================================

-- 1. Shop Income / Cash Register Ledger
create table if not exists public.income_entries (
  id uuid primary key default gen_random_uuid(),
  entry_date date not null default current_date,
  source text not null default 'walk_in' check (source in ('walk_in', 'appointment', 'product_sale', 'other')),
  category text not null default 'Haircut',
  barber_id uuid references public.barbers(id) on delete set null,
  barber_name text not null default 'Topon Roy',
  appointment_id uuid references public.appointments(id) on delete set null,
  customer_name text,
  amount_bdt int not null check (amount_bdt > 0),
  payment_method text not null default 'cash' check (payment_method in ('cash', 'bkash', 'nagad', 'rocket', 'bank')),
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists idx_income_entries_date on public.income_entries(entry_date desc);
create index if not exists idx_income_entries_barber on public.income_entries(barber_id);

-- 2. Shop Operating Expenses Ledger
create table if not exists public.expense_entries (
  id uuid primary key default gen_random_uuid(),
  entry_date date not null default current_date,
  category text not null default 'Blades & Supplies',
  title text not null,
  vendor text,
  amount_bdt int not null check (amount_bdt > 0),
  payment_method text not null default 'cash' check (payment_method in ('cash', 'bkash', 'nagad', 'rocket', 'bank')),
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists idx_expense_entries_date on public.expense_entries(entry_date desc);
create index if not exists idx_expense_entries_category on public.expense_entries(category);

-- 3. Staff Salary Structure (Fixed Monthly, Commission %, or Hybrid)
create table if not exists public.staff_salary_configs (
  barber_id uuid primary key references public.barbers(id) on delete cascade,
  pay_type text not null default 'fixed_monthly' check (pay_type in ('fixed_monthly', 'commission', 'hybrid')),
  base_monthly_salary_bdt int not null default 0 check (base_monthly_salary_bdt >= 0),
  commission_percent numeric(5,2) not null default 0 check (commission_percent >= 0 and commission_percent <= 100),
  updated_at timestamptz not null default now()
);

-- 4. Staff Salary, Advance & Bonus Payments Ledger
create table if not exists public.salary_payments (
  id uuid primary key default gen_random_uuid(),
  barber_id uuid not null references public.barbers(id) on delete cascade,
  barber_name text not null,
  salary_month text not null check (salary_month ~ '^\d{4}-\d{2}$'),
  payment_date date not null default current_date,
  payment_type text not null default 'salary' check (payment_type in ('salary', 'advance', 'bonus', 'commission_payout')),
  amount_bdt int not null check (amount_bdt > 0),
  payment_method text not null default 'cash' check (payment_method in ('cash', 'bkash', 'nagad', 'rocket', 'bank')),
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists idx_salary_payments_month on public.salary_payments(salary_month, barber_id);

-- Strict Admin-Only Row Level Security
alter table public.income_entries enable row level security;
alter table public.expense_entries enable row level security;
alter table public.staff_salary_configs enable row level security;
alter table public.salary_payments enable row level security;

create policy "Admins manage income_entries" on public.income_entries for all using (public.is_admin());
create policy "Admins manage expense_entries" on public.expense_entries for all using (public.is_admin());
create policy "Admins manage staff_salary_configs" on public.staff_salary_configs for all using (public.is_admin());
create policy "Admins manage salary_payments" on public.salary_payments for all using (public.is_admin());

-- Seed default salary structure for Diponkar Roy & Topon Roy
insert into public.staff_salary_configs (barber_id, pay_type, base_monthly_salary_bdt, commission_percent)
select id,
       case when slug = 'diponkar-roy' then 'hybrid' else 'commission' end,
       case when slug = 'diponkar-roy' then 10000 else 0 end,
       case when slug = 'diponkar-roy' then 10 else 0 end
from public.barbers
on conflict (barber_id) do nothing;
