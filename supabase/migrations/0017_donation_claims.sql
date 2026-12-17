-- Donation claims: only users who submit payment-complete verify form.
create table if not exists public.donation_claims (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  email text not null,
  amount text,
  method text not null check (method in ('mfs','crypto')),
  transaction_id text not null check (char_length(trim(transaction_id)) >= 4),
  created_at timestamptz not null default now()
);
create index if not exists donation_claims_created_idx on public.donation_claims(created_at desc);
alter table public.donation_claims enable row level security;
drop policy if exists "insert own donation claim" on public.donation_claims;
create policy "insert own donation claim" on public.donation_claims for insert to authenticated
with check (auth.uid() = user_id and lower(email) = lower(coalesce(auth.jwt() ->> 'email','')));
drop policy if exists "select own or owner donation claims" on public.donation_claims;
create policy "select own or owner donation claims" on public.donation_claims for select to authenticated
using (auth.uid() = user_id or public.is_site_owner());
