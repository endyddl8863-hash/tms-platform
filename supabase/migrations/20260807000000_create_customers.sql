-- TMS Customers schema
-- Run this in the Supabase SQL Editor (or via supabase db push).

create extension if not exists pgcrypto;

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  email text,
  company text,
  job_title text,
  region text,
  assigned_mp text,
  referrer text,
  grade text not null default '일반'
    check (grade in ('다이아몬드', '골드', '실버', '일반')),
  contract_status text not null default '미계약'
    check (contract_status in ('계약완료', '계약진행', '미계약')),
  monthly_premium integer not null default 0 check (monthly_premium >= 0),
  interested_products text[] not null default '{}',
  next_consultation_date date,
  recent_memo text,
  status text not null default '유지관리'
    check (status in ('VIP', '계약예정', '리쿠르팅 가능', '소개가능', '유지관리')),
  tags text[] not null default '{}',
  last_contact date,
  registered_at date not null default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.consultations (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers (id) on delete cascade,
  consulted_at timestamptz not null default now(),
  type text not null
    check (type in ('전화상담', '방문상담', '화상미팅', '계약상담', '사후관리')),
  mp_name text,
  summary text not null,
  next_action text,
  created_at timestamptz not null default now()
);

create index if not exists customers_status_idx on public.customers (status);
create index if not exists customers_assigned_mp_idx on public.customers (assigned_mp);
create index if not exists customers_name_idx on public.customers (name);
create index if not exists consultations_customer_id_idx
  on public.consultations (customer_id);
create index if not exists consultations_consulted_at_idx
  on public.consultations (consulted_at desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists customers_set_updated_at on public.customers;
create trigger customers_set_updated_at
before update on public.customers
for each row
execute function public.set_updated_at();

alter table public.customers enable row level security;
alter table public.consultations enable row level security;

-- Temporary open policies for UI development before auth is added.
-- Replace these with authenticated/role-based policies before production launch.
drop policy if exists "customers_select_all" on public.customers;
drop policy if exists "customers_insert_all" on public.customers;
drop policy if exists "customers_update_all" on public.customers;
drop policy if exists "customers_delete_all" on public.customers;
drop policy if exists "consultations_select_all" on public.consultations;
drop policy if exists "consultations_insert_all" on public.consultations;
drop policy if exists "consultations_update_all" on public.consultations;
drop policy if exists "consultations_delete_all" on public.consultations;

create policy "customers_select_all"
  on public.customers for select
  to anon, authenticated
  using (true);

create policy "customers_insert_all"
  on public.customers for insert
  to anon, authenticated
  with check (true);

create policy "customers_update_all"
  on public.customers for update
  to anon, authenticated
  using (true)
  with check (true);

create policy "customers_delete_all"
  on public.customers for delete
  to anon, authenticated
  using (true);

create policy "consultations_select_all"
  on public.consultations for select
  to anon, authenticated
  using (true);

create policy "consultations_insert_all"
  on public.consultations for insert
  to anon, authenticated
  with check (true);

create policy "consultations_update_all"
  on public.consultations for update
  to anon, authenticated
  using (true)
  with check (true);

create policy "consultations_delete_all"
  on public.consultations for delete
  to anon, authenticated
  using (true);
