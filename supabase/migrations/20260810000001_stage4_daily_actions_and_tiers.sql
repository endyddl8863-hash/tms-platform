-- TMS AI Branch Manager Stage 4
-- Extends Stage 3 tables: daily ops, incentive next-tier fields, manager.
-- Does not drop or rename existing Stage 3 tables.

create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

----------------------------
-- mp_members: manager
----------------------------
alter table public.mp_members
  add column if not exists manager_name text;

update public.mp_members
set manager_name = coalesce(manager_name, '김지점장')
where manager_name is null;

----------------------------
-- insurer_incentives: next-tier + admin fields
-- (serves as campaigns; amounts are admin-entered, never hardcoded in app)
----------------------------
alter table public.insurer_incentives
  add column if not exists apply_month text;

alter table public.insurer_incentives
  add column if not exists performance_basis text;

alter table public.insurer_incentives
  add column if not exists next_tier_threshold integer;

alter table public.insurer_incentives
  add column if not exists next_tier_bonus integer not null default 0;

alter table public.insurer_incentives
  add column if not exists is_active boolean not null default true;

-- Backfill apply_month from start_date where missing
update public.insurer_incentives
set apply_month = to_char(start_date, 'YYYY-MM')
where apply_month is null;

update public.insurer_incentives
set next_tier_threshold = coalesce(next_tier_threshold, target_amount)
where next_tier_threshold is null;

update public.insurer_incentives
set next_tier_bonus = coalesce(nullif(next_tier_bonus, 0), estimated_bonus)
where next_tier_bonus = 0 and estimated_bonus > 0;

update public.insurer_incentives
set performance_basis = coalesce(performance_basis, '월납보험료 환산')
where performance_basis is null;

-- Drop/recreate generated column for remaining_to_next_tier if needed
do $$
begin
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public'
      and table_name = 'insurer_incentives'
      and column_name = 'remaining_to_next_tier'
  ) then
    alter table public.insurer_incentives
      add column remaining_to_next_tier integer
      generated always as (
        greatest(coalesce(next_tier_threshold, target_amount) - current_amount, 0)
      ) stored;
  end if;
end $$;

----------------------------
-- mdrt_progress: projected achievement date
----------------------------
alter table public.mdrt_progress
  add column if not exists projected_achievement_date date;

update public.mdrt_progress
set projected_achievement_date = coalesce(projected_achievement_date, '2026-11-18'::date)
where projected_achievement_date is null;

----------------------------
-- daily_mp_actions: per-MP daily operating snapshot
----------------------------
create table if not exists public.daily_mp_actions (
  id uuid primary key default gen_random_uuid(),
  mp_id uuid not null references public.mp_members (id) on delete cascade,
  date date not null default current_date,
  manager_name text,
  scheduled_consultations integer not null default 0
    check (scheduled_consultations >= 0),
  pending_customers integer not null default 0
    check (pending_customers >= 0),
  recontact_customers integer not null default 0
    check (recontact_customers >= 0),
  activity_count integer not null default 0
    check (activity_count >= 0),
  today_actions text[] not null default '{}',
  priority_action text,
  status text not null default 'open'
    check (status in ('open', 'in_progress', 'done')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (mp_id, date)
);

create index if not exists daily_mp_actions_mp_id_idx
  on public.daily_mp_actions (mp_id);
create index if not exists daily_mp_actions_date_idx
  on public.daily_mp_actions (date desc);

drop trigger if exists daily_mp_actions_set_updated_at on public.daily_mp_actions;
create trigger daily_mp_actions_set_updated_at
before update on public.daily_mp_actions
for each row
execute function public.set_updated_at();

alter table public.daily_mp_actions enable row level security;

drop policy if exists "daily_mp_actions_select_all" on public.daily_mp_actions;
drop policy if exists "daily_mp_actions_insert_all" on public.daily_mp_actions;
drop policy if exists "daily_mp_actions_update_all" on public.daily_mp_actions;
drop policy if exists "daily_mp_actions_delete_all" on public.daily_mp_actions;

create policy "daily_mp_actions_select_all"
  on public.daily_mp_actions for select
  to anon, authenticated
  using (true);

create policy "daily_mp_actions_insert_all"
  on public.daily_mp_actions for insert
  to anon, authenticated
  with check (true);

create policy "daily_mp_actions_update_all"
  on public.daily_mp_actions for update
  to anon, authenticated
  using (true)
  with check (true);

create policy "daily_mp_actions_delete_all"
  on public.daily_mp_actions for delete
  to anon, authenticated
  using (true);

----------------------------
-- Convenience view: campaigns (= insurer_incentives)
----------------------------
create or replace view public.campaigns as
select
  id,
  insurer_name,
  campaign_name,
  apply_month,
  performance_basis,
  start_date,
  end_date,
  target_amount,
  current_amount,
  remaining_amount,
  next_tier_threshold,
  remaining_to_next_tier,
  estimated_bonus,
  next_tier_bonus,
  priority,
  description,
  is_active,
  created_at,
  updated_at
from public.insurer_incentives;

----------------------------
-- Seed Stage 4 daily actions + tier fields
----------------------------
update public.insurer_incentives
set
  apply_month = '2026-08',
  performance_basis = '월납보험료 환산',
  next_tier_threshold = case id
    when 'b2000000-0000-4000-8000-000000000001' then 5000000
    when 'b2000000-0000-4000-8000-000000000002' then 3000000
    when 'b2000000-0000-4000-8000-000000000003' then 1100000
    else target_amount
  end,
  next_tier_bonus = case id
    when 'b2000000-0000-4000-8000-000000000001' then 350000
    when 'b2000000-0000-4000-8000-000000000002' then 500000
    when 'b2000000-0000-4000-8000-000000000003' then 200000
    else estimated_bonus
  end,
  is_active = true
where id in (
  'b2000000-0000-4000-8000-000000000001',
  'b2000000-0000-4000-8000-000000000002',
  'b2000000-0000-4000-8000-000000000003'
);

insert into public.daily_mp_actions (
  mp_id, date, manager_name,
  scheduled_consultations, pending_customers, recontact_customers,
  activity_count, today_actions, priority_action, status
) values
  (
    'a1000000-0000-4000-8000-000000000001', '2026-08-10', '김지점장',
    2, 3, 2, 4,
    array['기존 고객 보장분석 2건', '추가특약 제안 1건', '삼성생명 시책 고객 검토'],
    '오늘 상담 2건 + 추가 제안 1건 우선',
    'open'
  ),
  (
    'a1000000-0000-4000-8000-000000000002', '2026-08-10', '김지점장',
    1, 5, 4, 2,
    array['기존 고객 3명 재접촉', '보장분석 1건', '삼성생명 시책 대상 검토'],
    '기존 고객 3명 재접촉 + 보장분석 1건',
    'open'
  ),
  (
    'a1000000-0000-4000-8000-000000000003', '2026-08-10', '김지점장',
    2, 1, 1, 5,
    array['삼성생명 시책 가능 고객 우선', '소개 미팅 1건', 'Period 잔여 클로징'],
    '시책 구간 마감 상담 우선',
    'open'
  ),
  (
    'a1000000-0000-4000-8000-000000000004', '2026-08-10', '김지점장',
    0, 4, 5, 1,
    array['오전 콜 10건', '오후 방문 2건', '재접촉 리스트 작성'],
    '오늘 콜 10건 + 방문 2건으로 리듬 회복',
    'open'
  ),
  (
    'a1000000-0000-4000-8000-000000000005', '2026-08-10', '김지점장',
    2, 2, 3, 3,
    array['리모델링 상담 1건', '추가특약 제안 1건', '한화 시책 검토'],
    'APC 잔여 좁히기 — 리모델링 상담 우선',
    'open'
  ),
  (
    'a1000000-0000-4000-8000-000000000006', '2026-08-10', '김지점장',
    1, 1, 1, 4,
    array['소개 고객 미팅 확정', '차기 Period 시드 확보', '메리츠 시책 잔여 검토'],
    '소개 1명 확정 + 차기 Period 시드',
    'open'
  )
on conflict (mp_id, date) do nothing;
