import type {
  AiManagerActionRowDb,
  ApcProgressRowDb,
  BranchDailyStatsRowDb,
  DailyMpActionRowDb,
  InsurerIncentiveRowDb,
  MdrtProgressRowDb,
  MpIncentiveProgressRowDb,
  MpMemberRowDb,
  MpPerformanceRowDb,
} from "@/types/database";
import type {
  AiActionCategory,
  AiActionStatus,
  AiManagerAction,
  ApcProgress,
  BranchDailyStats,
  DailyMpAction,
  IncentivePriority,
  InsurerIncentive,
  MdrtProgress,
  MdrtStatus,
  MpIncentiveProgress,
  MpMember,
  MpMemberStatus,
  MpPerformance,
} from "@/lib/ai-branch-manager/entities";

function asStatus(value: string): MpMemberStatus {
  if (value === "inactive" || value === "leave") return value;
  return "active";
}

function asPriority(value: string): IncentivePriority {
  if (value === "high" || value === "low") return value;
  return "medium";
}

function asMdrtStatus(value: string): MdrtStatus {
  if (
    value === "on_track" ||
    value === "attention" ||
    value === "risk" ||
    value === "achieved"
  ) {
    return value;
  }
  return "attention";
}

function asActionCategory(value: string): AiActionCategory {
  const allowed: AiActionCategory[] = [
    "activity",
    "performance",
    "incentive",
    "mdrt",
    "apc",
    "recruiting",
    "consultation",
  ];
  return allowed.includes(value as AiActionCategory)
    ? (value as AiActionCategory)
    : "performance";
}

function asActionStatus(value: string): AiActionStatus {
  if (value === "completed" || value === "dismissed") return value;
  return "pending";
}

function asDailyStatus(value: string): DailyMpAction["status"] {
  if (value === "in_progress" || value === "done") return value;
  return "open";
}

export function mapMpMember(row: MpMemberRowDb): MpMember {
  return {
    id: row.id,
    name: row.name,
    teamName: row.team_name,
    branchName: row.branch_name,
    status: asStatus(row.status),
    joinDate: row.join_date,
    phone: row.phone,
    email: row.email,
    position: row.position,
    managerName: row.manager_name,
    annualMdrtTarget: row.annual_mdrt_target,
    apcAnnualTarget: row.apc_annual_target,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapMpPerformance(row: MpPerformanceRowDb): MpPerformance {
  return {
    id: row.id,
    mpId: row.mp_id,
    year: row.year,
    month: row.month,
    totalPerformance: row.total_performance,
    monthlyTarget: row.monthly_target,
    achievementRate: Number(row.achievement_rate ?? 0),
    newContractCount: row.new_contract_count,
    monthlyPremium: row.monthly_premium,
    anp: row.anp,
    activeDays: row.active_days,
    activityCount: row.activity_count,
    consultationCount: row.consultation_count,
    contractCount: row.contract_count,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapInsurerIncentive(row: InsurerIncentiveRowDb): InsurerIncentive {
  const nextTier = row.next_tier_threshold ?? row.target_amount;
  return {
    id: row.id,
    insurerName: row.insurer_name,
    campaignName: row.campaign_name,
    startDate: row.start_date,
    endDate: row.end_date,
    targetAmount: row.target_amount,
    currentAmount: row.current_amount,
    remainingAmount: row.remaining_amount,
    estimatedBonus: row.estimated_bonus,
    priority: asPriority(row.priority),
    description: row.description,
    applyMonth: row.apply_month,
    performanceBasis: row.performance_basis,
    nextTierThreshold: nextTier,
    remainingToNextTier:
      row.remaining_to_next_tier ?? Math.max(nextTier - row.current_amount, 0),
    nextTierBonus: row.next_tier_bonus ?? row.estimated_bonus,
    isActive: row.is_active ?? true,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapMpIncentiveProgress(
  row: MpIncentiveProgressRowDb,
): MpIncentiveProgress {
  return {
    id: row.id,
    mpId: row.mp_id,
    incentiveId: row.incentive_id,
    currentAmount: row.current_amount,
    targetAmount: row.target_amount,
    achievementRate: Number(row.achievement_rate ?? 0),
    remainingAmount: row.remaining_amount,
    estimatedBonus: row.estimated_bonus,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapMdrtProgress(row: MdrtProgressRowDb): MdrtProgress {
  return {
    id: row.id,
    mpId: row.mp_id,
    year: row.year,
    targetAmount: row.target_amount,
    currentAmount: row.current_amount,
    achievementRate: Number(row.achievement_rate ?? 0),
    remainingAmount: row.remaining_amount,
    requiredMonthlyAverage: row.required_monthly_average,
    projectedAmount: row.projected_amount,
    projectedAchievementDate: row.projected_achievement_date,
    status: asMdrtStatus(row.status),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapApcProgress(row: ApcProgressRowDb): ApcProgress {
  return {
    id: row.id,
    mpId: row.mp_id,
    year: row.year,
    period: row.period,
    periodStart: row.period_start,
    periodEnd: row.period_end,
    targetAmount: row.target_amount,
    currentAmount: row.current_amount,
    achievementRate: Number(row.achievement_rate ?? 0),
    remainingAmount: row.remaining_amount,
    achieved: row.achieved,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapBranchDailyStats(row: BranchDailyStatsRowDb): BranchDailyStats {
  return {
    id: row.id,
    branchName: row.branch_name,
    date: row.date,
    activeMpCount: row.active_mp_count,
    totalMpCount: row.total_mp_count,
    dailyContractCount: row.daily_contract_count,
    dailyPerformance: row.daily_performance,
    monthlyAccumulatedPerformance: row.monthly_accumulated_performance,
    monthlyTarget: row.monthly_target,
    activityCount: row.activity_count,
    consultationCount: row.consultation_count,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapAiManagerAction(row: AiManagerActionRowDb): AiManagerAction {
  return {
    id: row.id,
    mpId: row.mp_id,
    date: row.date,
    priority: asPriority(row.priority),
    category: asActionCategory(row.category),
    reason: row.reason,
    recommendedAction: row.recommended_action,
    message: row.message,
    status: asActionStatus(row.status),
    createdAt: row.created_at,
  };
}

export function mapDailyMpAction(row: DailyMpActionRowDb): DailyMpAction {
  return {
    id: row.id,
    mpId: row.mp_id,
    date: row.date,
    managerName: row.manager_name,
    scheduledConsultations: row.scheduled_consultations,
    pendingCustomers: row.pending_customers,
    recontactCustomers: row.recontact_customers,
    activityCount: row.activity_count,
    todayActions: row.today_actions ?? [],
    priorityAction: row.priority_action,
    status: asDailyStatus(row.status),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
