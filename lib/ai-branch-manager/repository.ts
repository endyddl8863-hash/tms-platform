import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import type {
  AiManagerAction,
  ApcProgress,
  BranchDailyStats,
  CreateInsurerIncentiveInput,
  CreateMpMemberInput,
  DailyMpAction,
  InsurerIncentive,
  MdrtProgress,
  MpIncentiveProgress,
  MpMember,
  MpPerformance,
  UpsertApcProgressInput,
  UpsertDailyMpActionInput,
  UpsertMdrtProgressInput,
  UpsertMpIncentiveProgressInput,
  UpsertMpPerformanceInput,
} from "@/lib/ai-branch-manager/entities";
import {
  mapAiManagerAction,
  mapApcProgress,
  mapBranchDailyStats,
  mapDailyMpAction,
  mapInsurerIncentive,
  mapMdrtProgress,
  mapMpIncentiveProgress,
  mapMpMember,
  mapMpPerformance,
} from "@/lib/ai-branch-manager/mappers";

export type AiBranchClient = SupabaseClient<Database>;

export class AiBranchRepositoryError extends Error {
  constructor(
    message: string,
    readonly cause?: unknown,
  ) {
    super(message);
    this.name = "AiBranchRepositoryError";
  }
}

function throwRepoError(message: string, error: unknown): never {
  const detail =
    error && typeof error === "object" && "message" in error
      ? String((error as { message: string }).message)
      : undefined;

  throw new AiBranchRepositoryError(
    detail ? `${message}: ${detail}` : message,
    error,
  );
}

/** Query: MP members */
export async function getMPMembers(
  client: AiBranchClient,
): Promise<MpMember[]> {
  const { data, error } = await client
    .from("mp_members")
    .select("*")
    .order("name", { ascending: true });

  if (error) throwRepoError("MP 목록을 불러오지 못했습니다", error);
  return (data ?? []).map(mapMpMember);
}

/** Query: MP monthly performance */
export async function getMPPerformance(
  client: AiBranchClient,
  options?: { year?: number; month?: number; mpId?: string },
): Promise<MpPerformance[]> {
  let query = client.from("mp_performance").select("*");

  if (options?.year != null) query = query.eq("year", options.year);
  if (options?.month != null) query = query.eq("month", options.month);
  if (options?.mpId) query = query.eq("mp_id", options.mpId);

  const { data, error } = await query
    .order("year", { ascending: false })
    .order("month", { ascending: false });

  if (error) throwRepoError("MP 실적을 불러오지 못했습니다", error);
  return (data ?? []).map(mapMpPerformance);
}

/** Query: insurer campaigns / incentives */
export async function getInsurerIncentives(
  client: AiBranchClient,
  options?: { activeOnly?: boolean },
): Promise<InsurerIncentive[]> {
  const base = client.from("insurer_incentives").select("*");
  const query =
    options?.activeOnly === false
      ? base
      : base.eq("is_active", true);

  const { data, error } = await query.order("end_date", { ascending: true });

  if (error) {
    // Stage 3 schema without is_active: retry unfiltered
    if (String(error.message).includes("is_active")) {
      const fallback = await client
        .from("insurer_incentives")
        .select("*")
        .order("end_date", { ascending: true });
      if (fallback.error) {
        throwRepoError("보험사 시책을 불러오지 못했습니다", fallback.error);
      }
      return (fallback.data ?? []).map(mapInsurerIncentive);
    }
    throwRepoError("보험사 시책을 불러오지 못했습니다", error);
  }
  return (data ?? []).map(mapInsurerIncentive);
}

/** Query: MP-level incentive progress */
export async function getMPIncentiveProgress(
  client: AiBranchClient,
  options?: { mpId?: string; incentiveId?: string },
): Promise<MpIncentiveProgress[]> {
  let query = client.from("mp_incentive_progress").select("*");
  if (options?.mpId) query = query.eq("mp_id", options.mpId);
  if (options?.incentiveId) query = query.eq("incentive_id", options.incentiveId);

  const { data, error } = await query.order("updated_at", { ascending: false });
  if (error) throwRepoError("MP 시책 실적을 불러오지 못했습니다", error);
  return (data ?? []).map(mapMpIncentiveProgress);
}

/** Query: MDRT progress */
export async function getMDRTProgress(
  client: AiBranchClient,
  options?: { year?: number; mpId?: string },
): Promise<MdrtProgress[]> {
  let query = client.from("mdrt_progress").select("*");
  if (options?.year != null) query = query.eq("year", options.year);
  if (options?.mpId) query = query.eq("mp_id", options.mpId);

  const { data, error } = await query.order("year", { ascending: false });
  if (error) throwRepoError("MDRT 진행 현황을 불러오지 못했습니다", error);
  return (data ?? []).map(mapMdrtProgress);
}

/** Query: APC progress */
export async function getAPCProgress(
  client: AiBranchClient,
  options?: { year?: number; mpId?: string },
): Promise<ApcProgress[]> {
  let query = client.from("apc_progress").select("*");
  if (options?.year != null) query = query.eq("year", options.year);
  if (options?.mpId) query = query.eq("mp_id", options.mpId);

  const { data, error } = await query
    .order("year", { ascending: false })
    .order("period", { ascending: true });

  if (error) throwRepoError("APC 진행 현황을 불러오지 못했습니다", error);
  return (data ?? []).map(mapApcProgress);
}

/** Query: branch daily stats */
export async function getBranchDailyStats(
  client: AiBranchClient,
  options?: { branchName?: string; date?: string },
): Promise<BranchDailyStats[]> {
  let query = client.from("branch_daily_stats").select("*");
  if (options?.branchName) query = query.eq("branch_name", options.branchName);
  if (options?.date) query = query.eq("date", options.date);

  const { data, error } = await query.order("date", { ascending: false });
  if (error) throwRepoError("지점 일일 현황을 불러오지 못했습니다", error);
  return (data ?? []).map(mapBranchDailyStats);
}

/** Query: AI manager actions */
export async function getAIActions(
  client: AiBranchClient,
  options?: { date?: string; mpId?: string; status?: string },
): Promise<AiManagerAction[]> {
  let query = client.from("ai_manager_actions").select("*");
  if (options?.date) query = query.eq("date", options.date);
  if (options?.mpId) query = query.eq("mp_id", options.mpId);
  if (options?.status) query = query.eq("status", options.status);

  const { data, error } = await query.order("created_at", { ascending: false });
  if (error) throwRepoError("AI 액션을 불러오지 못했습니다", error);
  return (data ?? []).map(mapAiManagerAction);
}

/** Query: daily MP operating actions */
export async function getDailyMpActions(
  client: AiBranchClient,
  options?: { date?: string; mpId?: string },
): Promise<DailyMpAction[]> {
  let query = client.from("daily_mp_actions").select("*");
  if (options?.date) query = query.eq("date", options.date);
  if (options?.mpId) query = query.eq("mp_id", options.mpId);

  const { data, error } = await query.order("date", { ascending: false });
  if (error) throwRepoError("일일 액션을 불러오지 못했습니다", error);
  return (data ?? []).map(mapDailyMpAction);
}

/** Mutations used by admin data-entry panel */
export async function createMpMember(
  client: AiBranchClient,
  input: CreateMpMemberInput,
): Promise<MpMember> {
  const { data, error } = await client
    .from("mp_members")
    .insert({
      name: input.name,
      team_name: input.teamName,
      branch_name: input.branchName ?? "태인지점",
      status: input.status ?? "active",
      join_date: input.joinDate ?? null,
      phone: input.phone ?? null,
      email: input.email ?? null,
      position: input.position ?? null,
      manager_name: input.managerName ?? "김지점장",
      annual_mdrt_target: input.annualMdrtTarget ?? 0,
      apc_annual_target: input.apcAnnualTarget ?? 0,
    })
    .select("*")
    .single();

  if (error || !data) throwRepoError("MP 등록에 실패했습니다", error);
  return mapMpMember(data);
}

export async function upsertMpPerformance(
  client: AiBranchClient,
  input: UpsertMpPerformanceInput,
): Promise<MpPerformance> {
  const { data, error } = await client
    .from("mp_performance")
    .upsert(
      {
        mp_id: input.mpId,
        year: input.year,
        month: input.month,
        total_performance: input.totalPerformance,
        monthly_target: input.monthlyTarget,
        new_contract_count: input.newContractCount ?? 0,
        monthly_premium: input.monthlyPremium ?? input.totalPerformance,
        anp: input.anp ?? input.totalPerformance,
        active_days: input.activeDays ?? 0,
        activity_count: input.activityCount ?? 0,
        consultation_count: input.consultationCount ?? 0,
        contract_count: input.contractCount ?? 0,
      },
      { onConflict: "mp_id,year,month" },
    )
    .select("*")
    .single();

  if (error || !data) throwRepoError("월 실적 저장에 실패했습니다", error);
  return mapMpPerformance(data);
}

export async function createInsurerIncentive(
  client: AiBranchClient,
  input: CreateInsurerIncentiveInput,
): Promise<InsurerIncentive> {
  const { data, error } = await client
    .from("insurer_incentives")
    .insert({
      insurer_name: input.insurerName,
      campaign_name: input.campaignName,
      start_date: input.startDate,
      end_date: input.endDate,
      target_amount: input.targetAmount,
      current_amount: input.currentAmount ?? 0,
      estimated_bonus: input.estimatedBonus ?? 0,
      priority: input.priority ?? "medium",
      description: input.description ?? null,
      apply_month:
        input.applyMonth ?? input.startDate.slice(0, 7),
      performance_basis: input.performanceBasis ?? "월납보험료 환산",
      next_tier_threshold: input.nextTierThreshold ?? input.targetAmount,
      next_tier_bonus: input.nextTierBonus ?? input.estimatedBonus ?? 0,
      is_active: input.isActive ?? true,
    })
    .select("*")
    .single();

  if (error || !data) throwRepoError("시책 등록에 실패했습니다", error);
  return mapInsurerIncentive(data);
}

export async function updateInsurerIncentiveAmounts(
  client: AiBranchClient,
  id: string,
  currentAmount: number,
  targetAmount?: number,
  nextTierThreshold?: number,
  nextTierBonus?: number,
): Promise<InsurerIncentive> {
  const payload: {
    current_amount: number;
    target_amount?: number;
    next_tier_threshold?: number;
    next_tier_bonus?: number;
  } = { current_amount: currentAmount };
  if (targetAmount != null) payload.target_amount = targetAmount;
  if (nextTierThreshold != null) payload.next_tier_threshold = nextTierThreshold;
  if (nextTierBonus != null) payload.next_tier_bonus = nextTierBonus;

  const { data, error } = await client
    .from("insurer_incentives")
    .update(payload)
    .eq("id", id)
    .select("*")
    .single();

  if (error || !data) throwRepoError("시책 실적 수정에 실패했습니다", error);
  return mapInsurerIncentive(data);
}

export async function upsertMpIncentiveProgress(
  client: AiBranchClient,
  input: UpsertMpIncentiveProgressInput,
): Promise<MpIncentiveProgress> {
  const { data, error } = await client
    .from("mp_incentive_progress")
    .upsert(
      {
        mp_id: input.mpId,
        incentive_id: input.incentiveId,
        current_amount: input.currentAmount,
        target_amount: input.targetAmount,
        estimated_bonus: input.estimatedBonus ?? 0,
      },
      { onConflict: "mp_id,incentive_id" },
    )
    .select("*")
    .single();

  if (error || !data) throwRepoError("MP 시책 실적 저장에 실패했습니다", error);
  return mapMpIncentiveProgress(data);
}

export async function upsertMdrtProgress(
  client: AiBranchClient,
  input: UpsertMdrtProgressInput,
): Promise<MdrtProgress> {
  const remaining = Math.max(input.targetAmount - input.currentAmount, 0);
  const monthsLeft = Math.max(1, 12 - new Date().getMonth());
  const requiredMonthlyAverage =
    input.requiredMonthlyAverage ?? Math.ceil(remaining / monthsLeft);

  const { data, error } = await client
    .from("mdrt_progress")
    .upsert(
      {
        mp_id: input.mpId,
        year: input.year,
        target_amount: input.targetAmount,
        current_amount: input.currentAmount,
        required_monthly_average: requiredMonthlyAverage,
        projected_amount: input.projectedAmount ?? input.currentAmount,
        status: input.status ?? "attention",
      },
      { onConflict: "mp_id,year" },
    )
    .select("*")
    .single();

  if (error || !data) throwRepoError("MDRT 저장에 실패했습니다", error);
  return mapMdrtProgress(data);
}

export async function upsertApcProgress(
  client: AiBranchClient,
  input: UpsertApcProgressInput,
): Promise<ApcProgress> {
  const target = input.targetAmount ?? 3_400_000;
  const achieved = input.achieved ?? input.currentAmount >= target;

  const { data, error } = await client
    .from("apc_progress")
    .upsert(
      {
        mp_id: input.mpId,
        year: input.year,
        period: input.period,
        period_start: input.periodStart,
        period_end: input.periodEnd,
        target_amount: target,
        current_amount: input.currentAmount,
        achieved,
      },
      { onConflict: "mp_id,year,period" },
    )
    .select("*")
    .single();

  if (error || !data) throwRepoError("APC 저장에 실패했습니다", error);
  return mapApcProgress(data);
}

export async function upsertDailyMpAction(
  client: AiBranchClient,
  input: UpsertDailyMpActionInput,
): Promise<DailyMpAction> {
  const { data, error } = await client
    .from("daily_mp_actions")
    .upsert(
      {
        mp_id: input.mpId,
        date: input.date,
        manager_name: input.managerName ?? null,
        scheduled_consultations: input.scheduledConsultations ?? 0,
        pending_customers: input.pendingCustomers ?? 0,
        recontact_customers: input.recontactCustomers ?? 0,
        activity_count: input.activityCount ?? 0,
        today_actions: input.todayActions ?? [],
        priority_action: input.priorityAction ?? null,
        status: input.status ?? "open",
      },
      { onConflict: "mp_id,date" },
    )
    .select("*")
    .single();

  if (error || !data) throwRepoError("일일 액션 저장에 실패했습니다", error);
  return mapDailyMpAction(data);
}

export type RecordManagerActionInput = {
  mpId: string;
  date: string;
  /** Full log line already prefixed, e.g. "[기록] 상담 완료 · 14:32" */
  recordLabel: string;
  managerName?: string | null;
  /** Current dashboard snapshot used when inserting a new row */
  snapshot: {
    scheduledConsultations: number;
    pendingCustomers: number;
    recontactCustomers: number;
    activityCount: number;
    priorityAction?: string | null;
    existingTodayActions?: string[];
  };
  /** Which manager button was pressed — adjusts counters safely */
  kind:
    | "consult_done"
    | "ta_done"
    | "referral_request"
    | "contract_progress"
    | "recontact"
    | "hold";
};

/**
 * Appends a manager action log to daily_mp_actions without wiping other fields.
 * Uses existing Stage 4 table (unique on mp_id, date).
 */
export async function recordDailyManagerAction(
  client: AiBranchClient,
  input: RecordManagerActionInput,
): Promise<DailyMpAction> {
  const existingRows = await getDailyMpActions(client, {
    mpId: input.mpId,
    date: input.date,
  });
  const existing = existingRows[0];

  const baseActions =
    existing?.todayActions ?? input.snapshot.existingTodayActions ?? [];
  const nextActions = [...baseActions, input.recordLabel];

  let scheduled =
    existing?.scheduledConsultations ?? input.snapshot.scheduledConsultations;
  let pending = existing?.pendingCustomers ?? input.snapshot.pendingCustomers;
  let recontact =
    existing?.recontactCustomers ?? input.snapshot.recontactCustomers;
  let activity = existing?.activityCount ?? input.snapshot.activityCount;
  let status: DailyMpAction["status"] = existing?.status ?? "open";

  switch (input.kind) {
    case "consult_done":
      activity += 1;
      scheduled = Math.max(0, scheduled - 1);
      status = "in_progress";
      break;
    case "ta_done":
      activity += 1;
      status = "in_progress";
      break;
    case "referral_request":
      status = "in_progress";
      break;
    case "contract_progress":
      activity += 1;
      pending = Math.max(0, pending - 1);
      status = "in_progress";
      break;
    case "recontact":
      activity += 1;
      recontact = Math.max(0, recontact - 1);
      status = "in_progress";
      break;
    case "hold":
      status = "open";
      break;
  }

  if (existing) {
    const { data, error } = await client
      .from("daily_mp_actions")
      .update({
        today_actions: nextActions,
        scheduled_consultations: scheduled,
        pending_customers: pending,
        recontact_customers: recontact,
        activity_count: activity,
        status,
        manager_name:
          input.managerName ?? existing.managerName ?? null,
      })
      .eq("id", existing.id)
      .select("*")
      .single();

    if (error || !data) {
      throwRepoError("행동 기록 저장에 실패했습니다", error);
    }
    return mapDailyMpAction(data);
  }

  const { data, error } = await client
    .from("daily_mp_actions")
    .insert({
      mp_id: input.mpId,
      date: input.date,
      manager_name: input.managerName ?? null,
      scheduled_consultations: scheduled,
      pending_customers: pending,
      recontact_customers: recontact,
      activity_count: activity,
      today_actions: nextActions,
      priority_action: input.snapshot.priorityAction ?? null,
      status,
    })
    .select("*")
    .single();

  if (error || !data) {
    throwRepoError("행동 기록 저장에 실패했습니다", error);
  }
  return mapDailyMpAction(data);
}
