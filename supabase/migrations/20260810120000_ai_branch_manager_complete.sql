-- =============================================================================
-- TMS AI Branch Manager — 전체 스키마 일괄 적용 (Stage 3 + Stage 4)
-- 
-- 실행 방법:
-- 1) Supabase Dashboard → SQL Editor → New query
-- 2) 이 파일 전체 내용을 붙여넣고 Run
-- 3) 성공 후 /ai-branch-manager 새로고침 (데이터 소스: Supabase)
--
-- 이 스크립트는 idempotent 합니다 (IF NOT EXISTS / ON CONFLICT).
-- customers / consultations 테이블은 건드리지 않습니다.
-- =============================================================================

-- TMS AI Branch Manager operational schema (Stage 3)
-- Run in Supabase SQL Editor or via supabase db push.
-- AIA ?꾩궛 ?곕룞 ?놁쓬. ?대? ?ㅼ쟻/紐⑺몴/?쒖콉 ?곗씠?곕쭔 愿由?

create extension if not exists pgcrypto;

-- Ensure shared updated_at trigger function exists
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
-- 1. mp_members
----------------------------
create table if not exists public.mp_members (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  team_name text not null,
  branch_name text not null default '?쒖씤吏??,
  status text not null default 'active'
    check (status in ('active', 'inactive', 'leave')),
  join_date date,
  phone text,
  email text,
  position text,
  annual_mdrt_target integer not null default 0 check (annual_mdrt_target >= 0),
  apc_annual_target integer not null default 0 check (apc_annual_target >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists mp_members_status_idx on public.mp_members (status);
create index if not exists mp_members_team_name_idx on public.mp_members (team_name);
create index if not exists mp_members_branch_name_idx on public.mp_members (branch_name);

drop trigger if exists mp_members_set_updated_at on public.mp_members;
create trigger mp_members_set_updated_at
before update on public.mp_members
for each row
execute function public.set_updated_at();

----------------------------
-- 2. mp_performance
----------------------------
create table if not exists public.mp_performance (
  id uuid primary key default gen_random_uuid(),
  mp_id uuid not null references public.mp_members (id) on delete cascade,
  year integer not null check (year >= 2000),
  month integer not null check (month between 1 and 12),
  total_performance integer not null default 0 check (total_performance >= 0),
  monthly_target integer not null default 0 check (monthly_target >= 0),
  achievement_rate numeric
    generated always as (
      case
        when monthly_target > 0
          then round(total_performance::numeric / monthly_target::numeric, 4)
        else 0
      end
    ) stored,
  new_contract_count integer not null default 0 check (new_contract_count >= 0),
  monthly_premium integer not null default 0 check (monthly_premium >= 0),
  anp integer not null default 0 check (anp >= 0),
  active_days integer not null default 0 check (active_days >= 0),
  activity_count integer not null default 0 check (activity_count >= 0),
  consultation_count integer not null default 0 check (consultation_count >= 0),
  contract_count integer not null default 0 check (contract_count >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (mp_id, year, month)
);

create index if not exists mp_performance_mp_id_idx on public.mp_performance (mp_id);
create index if not exists mp_performance_year_month_idx
  on public.mp_performance (year, month);

drop trigger if exists mp_performance_set_updated_at on public.mp_performance;
create trigger mp_performance_set_updated_at
before update on public.mp_performance
for each row
execute function public.set_updated_at();

----------------------------
-- 3. insurer_incentives
----------------------------
create table if not exists public.insurer_incentives (
  id uuid primary key default gen_random_uuid(),
  insurer_name text not null,
  campaign_name text not null,
  start_date date not null,
  end_date date not null,
  target_amount integer not null default 0 check (target_amount >= 0),
  current_amount integer not null default 0 check (current_amount >= 0),
  remaining_amount integer
    generated always as (greatest(target_amount - current_amount, 0)) stored,
  estimated_bonus integer not null default 0 check (estimated_bonus >= 0),
  priority text not null default 'medium'
    check (priority in ('high', 'medium', 'low')),
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_date >= start_date)
);

create index if not exists insurer_incentives_priority_idx
  on public.insurer_incentives (priority);
create index if not exists insurer_incentives_end_date_idx
  on public.insurer_incentives (end_date);

drop trigger if exists insurer_incentives_set_updated_at on public.insurer_incentives;
create trigger insurer_incentives_set_updated_at
before update on public.insurer_incentives
for each row
execute function public.set_updated_at();

----------------------------
-- 4. mp_incentive_progress
----------------------------
create table if not exists public.mp_incentive_progress (
  id uuid primary key default gen_random_uuid(),
  mp_id uuid not null references public.mp_members (id) on delete cascade,
  incentive_id uuid not null references public.insurer_incentives (id) on delete cascade,
  current_amount integer not null default 0 check (current_amount >= 0),
  target_amount integer not null default 0 check (target_amount >= 0),
  achievement_rate numeric
    generated always as (
      case
        when target_amount > 0
          then round(current_amount::numeric / target_amount::numeric, 4)
        else 0
      end
    ) stored,
  remaining_amount integer
    generated always as (greatest(target_amount - current_amount, 0)) stored,
  estimated_bonus integer not null default 0 check (estimated_bonus >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (mp_id, incentive_id)
);

create index if not exists mp_incentive_progress_mp_id_idx
  on public.mp_incentive_progress (mp_id);
create index if not exists mp_incentive_progress_incentive_id_idx
  on public.mp_incentive_progress (incentive_id);

drop trigger if exists mp_incentive_progress_set_updated_at
  on public.mp_incentive_progress;
create trigger mp_incentive_progress_set_updated_at
before update on public.mp_incentive_progress
for each row
execute function public.set_updated_at();

----------------------------
-- 5. mdrt_progress
----------------------------
create table if not exists public.mdrt_progress (
  id uuid primary key default gen_random_uuid(),
  mp_id uuid not null references public.mp_members (id) on delete cascade,
  year integer not null check (year >= 2000),
  target_amount integer not null default 0 check (target_amount >= 0),
  current_amount integer not null default 0 check (current_amount >= 0),
  achievement_rate numeric
    generated always as (
      case
        when target_amount > 0
          then round(current_amount::numeric / target_amount::numeric, 4)
        else 0
      end
    ) stored,
  remaining_amount integer
    generated always as (greatest(target_amount - current_amount, 0)) stored,
  required_monthly_average integer not null default 0
    check (required_monthly_average >= 0),
  projected_amount integer not null default 0 check (projected_amount >= 0),
  status text not null default 'attention'
    check (status in ('on_track', 'attention', 'risk', 'achieved')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (mp_id, year)
);

create index if not exists mdrt_progress_mp_id_idx on public.mdrt_progress (mp_id);
create index if not exists mdrt_progress_year_idx on public.mdrt_progress (year);

drop trigger if exists mdrt_progress_set_updated_at on public.mdrt_progress;
create trigger mdrt_progress_set_updated_at
before update on public.mdrt_progress
for each row
execute function public.set_updated_at();

----------------------------
-- 6. apc_progress
-- 1 year = 6 Periods, 2 months = 1 Period, target = 3,400,000
----------------------------
create table if not exists public.apc_progress (
  id uuid primary key default gen_random_uuid(),
  mp_id uuid not null references public.mp_members (id) on delete cascade,
  year integer not null check (year >= 2000),
  period integer not null check (period between 1 and 6),
  period_start date not null,
  period_end date not null,
  target_amount integer not null default 3400000 check (target_amount >= 0),
  current_amount integer not null default 0 check (current_amount >= 0),
  achievement_rate numeric
    generated always as (
      case
        when target_amount > 0
          then round(current_amount::numeric / target_amount::numeric, 4)
        else 0
      end
    ) stored,
  remaining_amount integer
    generated always as (greatest(target_amount - current_amount, 0)) stored,
  achieved boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (mp_id, year, period),
  check (period_end >= period_start)
);

create index if not exists apc_progress_mp_id_idx on public.apc_progress (mp_id);
create index if not exists apc_progress_year_period_idx
  on public.apc_progress (year, period);

drop trigger if exists apc_progress_set_updated_at on public.apc_progress;
create trigger apc_progress_set_updated_at
before update on public.apc_progress
for each row
execute function public.set_updated_at();

----------------------------
-- 7. branch_daily_stats
----------------------------
create table if not exists public.branch_daily_stats (
  id uuid primary key default gen_random_uuid(),
  branch_name text not null default '?쒖씤吏??,
  date date not null,
  active_mp_count integer not null default 0 check (active_mp_count >= 0),
  total_mp_count integer not null default 0 check (total_mp_count >= 0),
  daily_contract_count integer not null default 0 check (daily_contract_count >= 0),
  daily_performance integer not null default 0 check (daily_performance >= 0),
  monthly_accumulated_performance integer not null default 0
    check (monthly_accumulated_performance >= 0),
  monthly_target integer not null default 0 check (monthly_target >= 0),
  activity_count integer not null default 0 check (activity_count >= 0),
  consultation_count integer not null default 0 check (consultation_count >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (branch_name, date)
);

create index if not exists branch_daily_stats_date_idx
  on public.branch_daily_stats (date desc);

drop trigger if exists branch_daily_stats_set_updated_at on public.branch_daily_stats;
create trigger branch_daily_stats_set_updated_at
before update on public.branch_daily_stats
for each row
execute function public.set_updated_at();

----------------------------
-- 8. ai_manager_actions
----------------------------
create table if not exists public.ai_manager_actions (
  id uuid primary key default gen_random_uuid(),
  mp_id uuid not null references public.mp_members (id) on delete cascade,
  date date not null default current_date,
  priority text not null default 'medium'
    check (priority in ('high', 'medium', 'low')),
  category text not null
    check (category in (
      'activity',
      'performance',
      'incentive',
      'mdrt',
      'apc',
      'recruiting',
      'consultation'
    )),
  reason text not null,
  recommended_action text not null,
  message text not null,
  status text not null default 'pending'
    check (status in ('pending', 'completed', 'dismissed')),
  created_at timestamptz not null default now()
);

create index if not exists ai_manager_actions_mp_id_idx
  on public.ai_manager_actions (mp_id);
create index if not exists ai_manager_actions_date_idx
  on public.ai_manager_actions (date desc);
create index if not exists ai_manager_actions_status_idx
  on public.ai_manager_actions (status);

----------------------------
-- RLS (dev-open; tighten before production)
----------------------------
alter table public.mp_members enable row level security;
alter table public.mp_performance enable row level security;
alter table public.insurer_incentives enable row level security;
alter table public.mp_incentive_progress enable row level security;
alter table public.mdrt_progress enable row level security;
alter table public.apc_progress enable row level security;
alter table public.branch_daily_stats enable row level security;
alter table public.ai_manager_actions enable row level security;

do $$
declare
  t text;
begin
  foreach t in array array[
    'mp_members',
    'mp_performance',
    'insurer_incentives',
    'mp_incentive_progress',
    'mdrt_progress',
    'apc_progress',
    'branch_daily_stats',
    'ai_manager_actions'
  ]
  loop
    execute format('drop policy if exists %I on public.%I', t || '_select_all', t);
    execute format('drop policy if exists %I on public.%I', t || '_insert_all', t);
    execute format('drop policy if exists %I on public.%I', t || '_update_all', t);
    execute format('drop policy if exists %I on public.%I', t || '_delete_all', t);

    execute format(
      'create policy %I on public.%I for select to anon, authenticated using (true)',
      t || '_select_all', t
    );
    execute format(
      'create policy %I on public.%I for insert to anon, authenticated with check (true)',
      t || '_insert_all', t
    );
    execute format(
      'create policy %I on public.%I for update to anon, authenticated using (true) with check (true)',
      t || '_update_all', t
    );
    execute format(
      'create policy %I on public.%I for delete to anon, authenticated using (true)',
      t || '_delete_all', t
    );
  end loop;
end $$;

----------------------------
-- Seed: ?쒖씤吏??MOCK MP + sample operational data
----------------------------
insert into public.mp_members (
  id, name, team_name, branch_name, status, join_date, phone, email, position,
  annual_mdrt_target, apc_annual_target
) values
  ('a1000000-0000-4000-8000-000000000001', '?댁닔吏?, '媛뺣궓1?', '?쒖씤吏??, 'active', '2023-03-01', '010-1000-0001', 'sujin@taein.co.kr', 'MP', 120000000, 20400000),
  ('a1000000-0000-4000-8000-000000000002', '?뺤슦??, '媛뺣궓1?', '?쒖씤吏??, 'active', '2022-07-15', '010-1000-0002', 'woosung@taein.co.kr', 'MP', 100000000, 20400000),
  ('a1000000-0000-4000-8000-000000000003', '?쒖삁由?, '媛뺣궓2?', '?쒖씤吏??, 'active', '2021-11-20', '010-1000-0003', 'yerin@taein.co.kr', '?쒕땲??MP', 110000000, 20400000),
  ('a1000000-0000-4000-8000-000000000004', '?ㅼ꽭??, '媛뺣궓2?', '?쒖씤吏??, 'active', '2024-01-08', '010-1000-0004', 'sehoon@taein.co.kr', 'MP', 90000000, 20400000),
  ('a1000000-0000-4000-8000-000000000005', '源?섏쁺', '?쒖큹?', '?쒖씤吏??, 'active', '2023-09-12', '010-1000-0005', 'nayoung@taein.co.kr', 'MP', 100000000, 20400000),
  ('a1000000-0000-4000-8000-000000000006', '諛뺣?以', '?쒖큹?', '?쒖씤吏??, 'active', '2020-05-03', '010-1000-0006', 'minjun@taein.co.kr', '?쒕땲??MP', 130000000, 20400000)
on conflict (id) do nothing;

insert into public.mp_performance (
  mp_id, year, month, total_performance, monthly_target,
  new_contract_count, monthly_premium, anp, active_days,
  activity_count, consultation_count, contract_count
) values
  ('a1000000-0000-4000-8000-000000000001', 2026, 8, 5200000, 6000000, 4, 5200000, 5200000, 16, 16, 9, 4),
  ('a1000000-0000-4000-8000-000000000002', 2026, 8, 2100000, 5000000, 1, 2100000, 2100000, 8, 8, 3, 1),
  ('a1000000-0000-4000-8000-000000000003', 2026, 8, 4800000, 4500000, 5, 4800000, 4800000, 18, 18, 11, 5),
  ('a1000000-0000-4000-8000-000000000004', 2026, 8, 1600000, 4500000, 1, 1600000, 1600000, 6, 6, 2, 1),
  ('a1000000-0000-4000-8000-000000000005', 2026, 8, 3900000, 5000000, 3, 3900000, 3900000, 13, 13, 7, 3),
  ('a1000000-0000-4000-8000-000000000006', 2026, 8, 6100000, 5500000, 6, 6100000, 6100000, 15, 15, 10, 6)
on conflict (mp_id, year, month) do nothing;

insert into public.insurer_incentives (
  id, insurer_name, campaign_name, start_date, end_date,
  target_amount, current_amount, estimated_bonus, priority, description
) values
  ('b2000000-0000-4000-8000-000000000001', '?쇱꽦?앸챸', '8??蹂댁옣???쒖콉', '2026-08-01', '2026-08-22', 5000000, 2800000, 350000, 'high', '?붿뿬 ?ъ꽦 ??異붽??섏씡'),
  ('b2000000-0000-4000-8000-000000000002', '硫붾━痢좏솕??, '?먮낫 吏묒쨷 罹좏럹??, '2026-08-01', '2026-08-31', 3000000, 2400000, 500000, 'high', 'ROI ?믪? ?쒖콉'),
  ('b2000000-0000-4000-8000-000000000003', '?쒗솕?앸챸', '留덇컧 ?꾨컯 ?쒖콉', '2026-08-01', '2026-08-15', 1100000, 950000, 200000, 'medium', '留덇컧 ?꾨컯')
on conflict (id) do nothing;

insert into public.mp_incentive_progress (
  mp_id, incentive_id, current_amount, target_amount, estimated_bonus
) values
  ('a1000000-0000-4000-8000-000000000001', 'b2000000-0000-4000-8000-000000000001', 900000, 1500000, 100000),
  ('a1000000-0000-4000-8000-000000000002', 'b2000000-0000-4000-8000-000000000001', 200000, 1000000, 70000),
  ('a1000000-0000-4000-8000-000000000003', 'b2000000-0000-4000-8000-000000000001', 1100000, 1200000, 120000),
  ('a1000000-0000-4000-8000-000000000005', 'b2000000-0000-4000-8000-000000000003', 400000, 500000, 50000)
on conflict (mp_id, incentive_id) do nothing;

insert into public.mdrt_progress (
  mp_id, year, target_amount, current_amount,
  required_monthly_average, projected_amount, status
) values
  ('a1000000-0000-4000-8000-000000000001', 2026, 120000000, 86400000, 6720000, 125000000, 'on_track'),
  ('a1000000-0000-4000-8000-000000000002', 2026, 100000000, 38000000, 12400000, 62000000, 'risk'),
  ('a1000000-0000-4000-8000-000000000003', 2026, 110000000, 89100000, 4180000, 118000000, 'on_track'),
  ('a1000000-0000-4000-8000-000000000004', 2026, 90000000, 26100000, 12780000, 45000000, 'risk'),
  ('a1000000-0000-4000-8000-000000000005', 2026, 100000000, 55000000, 9000000, 82000000, 'attention'),
  ('a1000000-0000-4000-8000-000000000006', 2026, 130000000, 114400000, 3120000, 135000000, 'on_track')
on conflict (mp_id, year) do nothing;

insert into public.apc_progress (
  mp_id, year, period, period_start, period_end,
  target_amount, current_amount, achieved
) values
  ('a1000000-0000-4000-8000-000000000001', 2026, 4, '2026-07-01', '2026-08-31', 3400000, 2980000, false),
  ('a1000000-0000-4000-8000-000000000002', 2026, 4, '2026-07-01', '2026-08-31', 3400000, 1450000, false),
  ('a1000000-0000-4000-8000-000000000003', 2026, 4, '2026-07-01', '2026-08-31', 3400000, 3200000, false),
  ('a1000000-0000-4000-8000-000000000004', 2026, 4, '2026-07-01', '2026-08-31', 3400000, 980000, false),
  ('a1000000-0000-4000-8000-000000000005', 2026, 4, '2026-07-01', '2026-08-31', 3400000, 2650000, false),
  ('a1000000-0000-4000-8000-000000000006', 2026, 4, '2026-07-01', '2026-08-31', 3400000, 3400000, true),
  -- prior achieved periods for year-event tracking
  ('a1000000-0000-4000-8000-000000000001', 2026, 1, '2026-01-01', '2026-02-28', 3400000, 3400000, true),
  ('a1000000-0000-4000-8000-000000000001', 2026, 2, '2026-03-01', '2026-04-30', 3400000, 3400000, true),
  ('a1000000-0000-4000-8000-000000000001', 2026, 3, '2026-05-01', '2026-06-30', 3400000, 3400000, true),
  ('a1000000-0000-4000-8000-000000000003', 2026, 1, '2026-01-01', '2026-02-28', 3400000, 3400000, true),
  ('a1000000-0000-4000-8000-000000000003', 2026, 2, '2026-03-01', '2026-04-30', 3400000, 3400000, true),
  ('a1000000-0000-4000-8000-000000000003', 2026, 3, '2026-05-01', '2026-06-30', 3400000, 3400000, true),
  ('a1000000-0000-4000-8000-000000000006', 2026, 1, '2026-01-01', '2026-02-28', 3400000, 3400000, true),
  ('a1000000-0000-4000-8000-000000000006', 2026, 2, '2026-03-01', '2026-04-30', 3400000, 3400000, true),
  ('a1000000-0000-4000-8000-000000000006', 2026, 3, '2026-05-01', '2026-06-30', 3400000, 3400000, true),
  ('a1000000-0000-4000-8000-000000000006', 2026, 5, '2026-09-01', '2026-10-31', 3400000, 3400000, true)
on conflict (mp_id, year, period) do nothing;

insert into public.branch_daily_stats (
  branch_name, date, active_mp_count, total_mp_count, daily_contract_count,
  daily_performance, monthly_accumulated_performance, monthly_target,
  activity_count, consultation_count
) values
  ('?쒖씤吏??, '2026-08-10', 6, 6, 3, 1800000, 23700000, 30500000, 42, 24)
on conflict (branch_name, date) do nothing;

insert into public.ai_manager_actions (
  mp_id, date, priority, category, reason, recommended_action, message, status
) values
  (
    'a1000000-0000-4000-8000-000000000002',
    '2026-08-10',
    'high',
    'apc',
    '???ъ꽦瑜???퀬 APC ?붿뿬 195留뚯썝',
    '湲곗〈 怨좉컼 3紐??ъ젒珥?+ 蹂댁옣遺꾩꽍 1嫄?,
    '?대쾲 ??APC源뚯? 195留뚯썝 ?⑥븯?? ?대쾲 二쇱뿉 湲곗〈 怨좉컼 3紐낅쭔 ?ㅼ떆 ?≪옄.',
    'pending'
  ),
  (
    'a1000000-0000-4000-8000-000000000004',
    '2026-08-10',
    'high',
    'activity',
    '理쒓렐 ?쒕룞??遺議? MDRT ?꾪뿕',
    '?ㅻ뒛 肄?10嫄?+ 諛⑸Ц 2嫄?,
    '?ㅻ뒛? 寃곌낵蹂대떎 由щ벉. 肄?10嫄는룸갑臾?2嫄대쭔 諛섎뱶??吏?ㅼ옄.',
    'pending'
  ),
  (
    'a1000000-0000-4000-8000-000000000001',
    '2026-08-10',
    'medium',
    'performance',
    '??紐⑺몴源뚯? 80留뚯썝 遺議?,
    '?곷떞 2嫄?+ 異붽? ?쒖븞 1嫄?,
    '?대쾲 ??紐⑺몴源뚯? 80留뚯썝?댁빞. ?ㅻ뒛 ?곷떞 2嫄대쭔 ?쒕?濡?留덈Т由ы븯??',
    'pending'
  );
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
set manager_name = coalesce(manager_name, '源吏?먯옣')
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
set performance_basis = coalesce(performance_basis, '?붾궔蹂댄뿕猷??섏궛')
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
  performance_basis = '?붾궔蹂댄뿕猷??섏궛',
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
    'a1000000-0000-4000-8000-000000000001', '2026-08-10', '源吏?먯옣',
    2, 3, 2, 4,
    array['湲곗〈 怨좉컼 蹂댁옣遺꾩꽍 2嫄?, '異붽??뱀빟 ?쒖븞 1嫄?, '?쇱꽦?앸챸 ?쒖콉 怨좉컼 寃??],
    '?ㅻ뒛 ?곷떞 2嫄?+ 異붽? ?쒖븞 1嫄??곗꽑',
    'open'
  ),
  (
    'a1000000-0000-4000-8000-000000000002', '2026-08-10', '源吏?먯옣',
    1, 5, 4, 2,
    array['湲곗〈 怨좉컼 3紐??ъ젒珥?, '蹂댁옣遺꾩꽍 1嫄?, '?쇱꽦?앸챸 ?쒖콉 ???寃??],
    '湲곗〈 怨좉컼 3紐??ъ젒珥?+ 蹂댁옣遺꾩꽍 1嫄?,
    'open'
  ),
  (
    'a1000000-0000-4000-8000-000000000003', '2026-08-10', '源吏?먯옣',
    2, 1, 1, 5,
    array['?쇱꽦?앸챸 ?쒖콉 媛??怨좉컼 ?곗꽑', '?뚭컻 誘명똿 1嫄?, 'Period ?붿뿬 ?대줈吏?],
    '?쒖콉 援ш컙 留덇컧 ?곷떞 ?곗꽑',
    'open'
  ),
  (
    'a1000000-0000-4000-8000-000000000004', '2026-08-10', '源吏?먯옣',
    0, 4, 5, 1,
    array['?ㅼ쟾 肄?10嫄?, '?ㅽ썑 諛⑸Ц 2嫄?, '?ъ젒珥?由ъ뒪???묒꽦'],
    '?ㅻ뒛 肄?10嫄?+ 諛⑸Ц 2嫄댁쑝濡?由щ벉 ?뚮났',
    'open'
  ),
  (
    'a1000000-0000-4000-8000-000000000005', '2026-08-10', '源吏?먯옣',
    2, 2, 3, 3,
    array['由щえ?몃쭅 ?곷떞 1嫄?, '異붽??뱀빟 ?쒖븞 1嫄?, '?쒗솕 ?쒖콉 寃??],
    'APC ?붿뿬 醫곹엳湲???由щえ?몃쭅 ?곷떞 ?곗꽑',
    'open'
  ),
  (
    'a1000000-0000-4000-8000-000000000006', '2026-08-10', '源吏?먯옣',
    1, 1, 1, 4,
    array['?뚭컻 怨좉컼 誘명똿 ?뺤젙', '李④린 Period ?쒕뱶 ?뺣낫', '硫붾━痢??쒖콉 ?붿뿬 寃??],
    '?뚭컻 1紐??뺤젙 + 李④린 Period ?쒕뱶',
    'open'
  )
on conflict (mp_id, date) do nothing;
