create table if not exists public.donor_intentions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  full_name text not null check (length(trim(full_name)) between 1 and 160),
  intended_amount numeric(12,2) not null check (intended_amount > 0),
  currency text not null check (currency in ('GHS', 'USD', 'GBP')),
  phone text check (length(phone) <= 40),
  email text check (length(email) <= 254),
  check (nullif(trim(phone), '') is not null or nullif(trim(email), '') is not null)
);
alter table public.donor_intentions enable row level security;
revoke all on public.donor_intentions from anon, authenticated;
grant insert (full_name, intended_amount, currency, phone, email) on public.donor_intentions to anon;
drop policy if exists "Visitors submit donor intentions" on public.donor_intentions;
create policy "Visitors submit donor intentions"
on public.donor_intentions for insert to anon
with check (true);
