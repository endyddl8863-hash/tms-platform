import {
  APC_MAX_PERIODS,
  APC_PERIOD_TARGET,
  YEAR_EVENT_PARTICIPATE_PERIODS,
  type AiBranchManagerDashboard,
  type CampaignPriority,
  type MpIncentiveSnapshot,
  type MpManagementCategory,
  type PaceOutlook,
  type RiskLevel,
} from "@/lib/ai-branch-manager/types";
import type {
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
  MpPerformance,
} from "@/lib/ai-branch-manager/entities";
import { formatWon } from "@/lib/ai-branch-manager/format";

function daysBetween(from: string, to: string) {
  const start = new Date(`${from}T00:00:00`);
  const end = new Date(`${to}T00:00:00`);
  const diff = Math.ceil((end.getTime() - start.getTime()) / 86_400_000);
  return Math.max(diff, 0);
}

function mapPriority(priority: IncentivePriority): CampaignPriority {
  if (priority === "high") return "priority";
  if (priority === "low") return "monitor";
  return "watch";
}

function mapMdrtOutlook(status: MdrtStatus): PaceOutlook {
  if (status === "on_track" || status === "achieved") return "on_track";
  if (status === "risk") return "needs_push";
  return "at_risk";
}

function mapRiskLevel(
  monthRate: number,
  mdrtStatus: MdrtStatus | undefined,
  activityCount: number,
): RiskLevel {
  if (monthRate < 0.5 || mdrtStatus === "risk" || activityCount < 8) {
    return "focus";
  }
  if (monthRate < 0.85 || mdrtStatus === "attention" || activityCount < 14) {
    return "watch";
  }
  return "normal";
}

function mapManagementCategory(params: {
  monthRate: number;
  mdrtStatus: MdrtStatus | undefined;
  riskLevel: RiskLevel;
  activityCount: number;
}): MpManagementCategory {
  const { monthRate, mdrtStatus, riskLevel, activityCount } = params;
  const isRisk = monthRate < 0.55 || mdrtStatus === "risk";
  if (isRisk) return "risk";

  const isAchievable = monthRate >= 0.8 && monthRate < 1.05;
  if (isAchievable) return "achievable";

  const isFocus = riskLevel === "focus" || activityCount < 8;
  if (isFocus) return "focus";

  return "normal";
}

function currentPeriodNumber(year: number, asOfDate: string) {
  const date = new Date(`${asOfDate}T00:00:00`);
  if (date.getFullYear() !== year) return 1;
  return Math.min(6, Math.floor(date.getMonth() / 2) + 1);
}

function incentiveCallToAction(
  insurerName: string,
  remainingToNextTier: number,
  nextTierBonus: number,
) {
  return `${insurerName} 다음 구간까지 ${formatWon(remainingToNextTier)} · ${formatWon(remainingToNextTier)} 추가 시 예상 추가 보상 +${formatWon(nextTierBonus)}`;
}

function buildIncentiveSnapshot(
  incentive: InsurerIncentive,
  progress?: MpIncentiveProgress,
): MpIncentiveSnapshot {
  const currentAmount = progress?.currentAmount ?? incentive.currentAmount;
  const nextTierThreshold =
    incentive.nextTierThreshold ||
    progress?.targetAmount ||
    incentive.targetAmount;
  const remainingToNextTier =
    progress != null
      ? Math.max(nextTierThreshold - currentAmount, 0)
      : incentive.remainingToNextTier;
  const nextTierBonus = incentive.nextTierBonus;

  return {
    incentiveId: incentive.id,
    insurerName: incentive.insurerName,
    campaignName: incentive.campaignName,
    currentAmount,
    nextTierThreshold,
    remainingToNextTier,
    nextTierBonus,
    callToAction: incentiveCallToAction(
      incentive.insurerName,
      remainingToNextTier,
      nextTierBonus,
    ),
  };
}

function buildCoachingFromDb(params: {
  name: string;
  monthRate: number;
  monthRemaining: number;
  apcRemaining: number;
  activityCount: number;
  action?: AiManagerAction;
  daily?: DailyMpAction;
}) {
  const {
    name,
    monthRate,
    monthRemaining,
    apcRemaining,
    activityCount,
    action,
    daily,
  } = params;

  const todayPriorityAction =
    daily?.priorityAction ??
    action?.recommendedAction ??
    `월 목표까지 ${formatWon(monthRemaining)} 부족합니다. 오늘 상담·재접촉을 우선하세요.`;

  const managerOneLiner =
    action?.message ??
    `이번 달 목표까지 ${formatWon(monthRemaining)}야. APC는 ${formatWon(apcRemaining)} 남았어.`;

  const recommendedSteps = [
    action?.recommendedAction ?? "기존 고객 재접촉",
    apcRemaining > 0
      ? `APC 잔여 ${formatWon(apcRemaining)} 좁히기`
      : "다음 Period 시드 고객 확보",
    activityCount < 10 ? "오늘 최소 활동량 채우기" : "시책 가능 계약 우선 검토",
  ];

  const coachingScript = [
    `${name} MP는 현재 월 목표 ${Math.round(monthRate * 100)}%입니다.`,
    `APC 달성까지 ${formatWon(apcRemaining)}이 부족합니다.`,
    "",
    "오늘 권장:",
    ...recommendedSteps.map((step, index) => `${index + 1}. ${step}`),
    "",
    "직원 전달 멘트:",
    `'${managerOneLiner}'`,
  ].join("\n");

  return {
    todayPriorityAction,
    managerOneLiner,
    recommendedSteps,
    coachingScript,
  };
}

function buildBriefingBullets(params: {
  activityCount: number;
  incentiveRemaining: number;
  apcAchievementRate: number;
  scheduledConsultations: number;
}) {
  const {
    activityCount,
    incentiveRemaining,
    apcAchievementRate,
    scheduledConsultations,
  } = params;

  return [
    activityCount < 10
      ? `최근 활동 ${activityCount}건으로 활동량 부족`
      : `최근 활동 ${activityCount}건`,
    `시책 잔여 ${formatWon(incentiveRemaining)}`,
    `APC ${Math.round(apcAchievementRate * 100)}%`,
    `오늘 상담 ${scheduledConsultations}건`,
  ];
}

/** Build today's priority actions from real DB metrics (Stage 4). */
function buildTodayPriorityActions(params: {
  scheduledConsultations: number;
  activityCount: number;
  monthRate: number;
  monthRemaining: number;
  pendingCustomers: number;
  recontactCustomers: number;
  incentiveRemaining: number;
  mdrtRate: number;
  apcRemaining: number;
  apcRate: number;
}): string[] {
  const actions: string[] = [];

  if (params.scheduledConsultations > 0) {
    actions.push(`오늘 상담 예정 ${params.scheduledConsultations}건`);
  }
  if (params.activityCount < 10) {
    actions.push(`최근 활동량 부족 (${params.activityCount}건)`);
  }
  if (params.monthRate < 0.85) {
    actions.push(
      `목표 대비 실적 부족 (달성률 ${Math.round(params.monthRate * 100)}% · 잔여 ${formatWon(params.monthRemaining)})`,
    );
  }
  if (params.recontactCustomers > 0 || params.pendingCustomers >= 3) {
    actions.push(
      `소개/TA 필요 (재접촉 ${params.recontactCustomers}명 · 미결 ${params.pendingCustomers}명)`,
    );
  }
  if (params.incentiveRemaining > 0) {
    actions.push(`시책 잔여 ${formatWon(params.incentiveRemaining)} 활용`);
  }
  if (params.mdrtRate < 0.85 || params.apcRemaining > 0) {
    actions.push(
      `MDRT/APC 목표 관리 (MDRT ${Math.round(params.mdrtRate * 100)}% · APC 잔여 ${formatWon(params.apcRemaining)})`,
    );
  }

  if (actions.length === 0) {
    actions.push("정상 진행 — 차기 시드 고객·소개 파이프라인 점검");
  }

  return actions;
}

function splitDailyActionLists(todayActions: string[] | undefined) {
  const raw = todayActions ?? [];
  const recordedActions = raw.filter((item) =>
    item.startsWith("[기록] "),
  );
  const legacyPriority = raw.filter((item) => !item.startsWith("[기록] "));
  return { recordedActions, legacyPriority };
}

export type DashboardSourceBundle = {
  members: MpMember[];
  performances: MpPerformance[];
  incentives: InsurerIncentive[];
  mdrtRows: MdrtProgress[];
  apcRows: ApcProgress[];
  branchStats: BranchDailyStats[];
  actions: AiManagerAction[];
  dailyActions: DailyMpAction[];
  incentiveProgress: MpIncentiveProgress[];
  asOfDate: string;
  year: number;
  month: number;
};

/**
 * Builds the AI Branch Manager dashboard from DB numbers only (Stage 4).
 * AI copy is derived from those numbers + stored action logs (never invents amounts).
 */
export function buildDashboardFromSource(
  bundle: DashboardSourceBundle,
): AiBranchManagerDashboard {
  const {
    members,
    performances,
    incentives,
    mdrtRows,
    apcRows,
    branchStats,
    actions,
    dailyActions,
    incentiveProgress,
    asOfDate,
    year,
  } = bundle;

  const activeMembers = members.filter((m) => m.status === "active");
  const perfByMp = new Map(performances.map((p) => [p.mpId, p]));
  const mdrtByMp = new Map(mdrtRows.map((m) => [m.mpId, m]));
  const periodNow = currentPeriodNumber(year, asOfDate);

  const apcByMp = new Map<string, ApcProgress[]>();
  for (const row of apcRows) {
    const list = apcByMp.get(row.mpId) ?? [];
    list.push(row);
    apcByMp.set(row.mpId, list);
  }

  const actionByMp = new Map<string, AiManagerAction>();
  for (const action of actions) {
    if (!actionByMp.has(action.mpId)) actionByMp.set(action.mpId, action);
  }

  const dailyByMp = new Map<string, DailyMpAction>();
  for (const daily of dailyActions) {
    if (daily.date === asOfDate) {
      dailyByMp.set(daily.mpId, daily);
      continue;
    }
    if (!dailyByMp.has(daily.mpId)) dailyByMp.set(daily.mpId, daily);
  }

  const incentiveById = new Map(incentives.map((item) => [item.id, item]));
  const progressByMp = new Map<string, MpIncentiveProgress[]>();
  for (const row of incentiveProgress) {
    const list = progressByMp.get(row.mpId) ?? [];
    list.push(row);
    progressByMp.set(row.mpId, list);
  }

  const activeIncentives = incentives.filter(
    (item) => item.isActive ?? true,
  );

  const latestBranch = branchStats[0];
  const monthPerformanceTotal = performances.reduce(
    (sum, item) => sum + item.totalPerformance,
    0,
  );
  const monthTargetTotal =
    latestBranch?.monthlyTarget ||
    performances.reduce((sum, item) => sum + item.monthlyTarget, 0);

  const mdrtTotalTarget = mdrtRows.reduce((sum, item) => sum + item.targetAmount, 0);
  const mdrtTotalCurrent = mdrtRows.reduce(
    (sum, item) => sum + item.currentAmount,
    0,
  );

  const currentApcRows = apcRows.filter((row) => row.period === periodNow);
  const apcCurrentTotal = currentApcRows.reduce(
    (sum, item) => sum + item.currentAmount,
    0,
  );
  const apcCurrentTarget =
    currentApcRows.reduce((sum, item) => sum + item.targetAmount, 0) ||
    APC_PERIOD_TARGET * Math.max(activeMembers.length, 1);

  const yearAchievedPeriods = members.length
    ? Math.round(
        members.reduce((sum, member) => {
          const rows = apcByMp.get(member.id) ?? [];
          return sum + rows.filter((row) => row.achieved).length;
        }, 0) / members.length,
      )
    : 0;

  const mpActions = members.map((member) => {
    const perf = perfByMp.get(member.id);
    const mdrt = mdrtByMp.get(member.id);
    const daily = dailyByMp.get(member.id);
    const apcList = apcByMp.get(member.id) ?? [];
    const currentApc =
      apcList.find((row) => row.period === periodNow) ??
      apcList[apcList.length - 1];
    const achievedPeriods = apcList.filter((row) => row.achieved).length;
    const monthPerf = perf?.totalPerformance ?? 0;
    const monthTarget = perf?.monthlyTarget ?? 0;
    const monthRate =
      monthTarget > 0 ? monthPerf / monthTarget : Number(perf?.achievementRate ?? 0);
    const monthRemaining = Math.max(monthTarget - monthPerf, 0);
    const activityCount = daily?.activityCount ?? perf?.activityCount ?? 0;
    const apcRemaining = currentApc?.remainingAmount ?? APC_PERIOD_TARGET;
    const periodsToParticipate = Math.max(
      YEAR_EVENT_PARTICIPATE_PERIODS - achievedPeriods,
      0,
    );
    const coaching = buildCoachingFromDb({
      name: member.name,
      monthRate,
      monthRemaining,
      apcRemaining,
      activityCount,
      action: actionByMp.get(member.id),
      daily,
    });

    const outlook = mdrt ? mapMdrtOutlook(mdrt.status) : "at_risk";
    const riskLevel = mapRiskLevel(monthRate, mdrt?.status, activityCount);
    const managementCategory = mapManagementCategory({
      monthRate,
      mdrtStatus: mdrt?.status,
      riskLevel,
      activityCount,
    });

    const mpProgressRows = progressByMp.get(member.id) ?? [];
    const incentivesForMp: MpIncentiveSnapshot[] =
      mpProgressRows.length > 0
        ? mpProgressRows
            .map((row) => {
              const incentive = incentiveById.get(row.incentiveId);
              if (!incentive) return null;
              if (!(incentive.isActive ?? true)) return null;
              return buildIncentiveSnapshot(incentive, row);
            })
            .filter((item): item is MpIncentiveSnapshot => item != null)
        : activeIncentives.map((incentive) => buildIncentiveSnapshot(incentive));

    const scheduledConsultations = daily?.scheduledConsultations ?? 0;
    const pendingCustomers = daily?.pendingCustomers ?? 0;
    const recontactCustomers = daily?.recontactCustomers ?? 0;
    const { recordedActions, legacyPriority } = splitDailyActionLists(
      daily?.todayActions,
    );
    const incentiveRemainingTotal = incentivesForMp.reduce(
      (sum, item) => sum + item.remainingToNextTier,
      0,
    );
    const mdrtRate = mdrt?.achievementRate ?? 0;
    const metricActions = buildTodayPriorityActions({
      scheduledConsultations,
      activityCount,
      monthRate,
      monthRemaining,
      pendingCustomers,
      recontactCustomers,
      incentiveRemaining: incentiveRemainingTotal,
      mdrtRate,
      apcRemaining,
      apcRate: currentApc?.achievementRate ?? 0,
    });
    const todayActions =
      metricActions.length > 0
        ? metricActions
        : legacyPriority.length > 0
          ? legacyPriority
          : metricActions;

    return {
      id: member.id,
      name: member.name,
      teamName: member.teamName,
      branchName: member.branchName,
      managerName:
        member.managerName ?? daily?.managerName ?? "김지점장",
      monthPerformance: monthPerf,
      monthTarget,
      monthAchievementRate: monthRate,
      monthRemainingAmount: monthRemaining,
      recent7DayActivityCount: activityCount,
      todayMinimumActivity:
        riskLevel === "focus" ? 6 : riskLevel === "watch" ? 4 : 3,
      scheduledConsultations,
      pendingCustomers,
      recontactCustomers,
      todayActions,
      recordedActions,
      dailyStatus: daily?.status ?? "open",
      incentiveRemainingTotal,
      managementCategory,
      riskLevel,
      ...coaching,
      todayPriorityAction:
        daily?.priorityAction ??
        metricActions[0] ??
        coaching.todayPriorityAction,
      recommendedSteps:
        metricActions.length > 0
          ? metricActions.slice(0, 4)
          : coaching.recommendedSteps,
      incentives: incentivesForMp,
      mdrt: {
        annualTarget: mdrt?.targetAmount ?? member.annualMdrtTarget,
        currentCumulative: mdrt?.currentAmount ?? 0,
        achievementRate: mdrt?.achievementRate ?? 0,
        remainingAmount:
          mdrt?.remainingAmount ??
          Math.max((mdrt?.targetAmount ?? member.annualMdrtTarget) - 0, 0),
        requiredMonthlyAverage: mdrt?.requiredMonthlyAverage ?? 0,
        projectedAchievementDate:
          mdrt?.projectedAchievementDate ?? asOfDate,
        paceOutlook: outlook,
        nextAction:
          outlook === "on_track"
            ? `현재 속도 기준 MDRT 달성 가능 · 월평균 ${formatWon(mdrt?.requiredMonthlyAverage ?? 0)} 유지`
            : `현재 속도 기준 목표 미달 예상 · 월평균 ${formatWon(mdrt?.requiredMonthlyAverage ?? 0)} 추가 필요`,
      },
      apc: {
        currentPeriodNumber: currentApc?.period ?? periodNow,
        periodTarget: currentApc?.targetAmount ?? APC_PERIOD_TARGET,
        currentPerformance: currentApc?.currentAmount ?? 0,
        remainingAmount: apcRemaining,
        achievementRate: currentApc?.achievementRate ?? 0,
        achievedPeriodsThisYear: achievedPeriods,
        maxPeriods: APC_MAX_PERIODS,
        yearEventEligible: achievedPeriods >= YEAR_EVENT_PARTICIPATE_PERIODS,
        periodsToMax: Math.max(APC_MAX_PERIODS - achievedPeriods, 0),
        periodsToParticipate,
        remainingMessage:
          apcRemaining > 0
            ? `이번 Period 달성까지 ${formatWon(apcRemaining)} 남았습니다.`
            : "이번 Period는 이미 달성했습니다.",
        summaryLabel: `APC ${achievedPeriods}/${APC_MAX_PERIODS}`,
      },
    };
  });

  const campaignPressures = activeIncentives.map((item) => {
    const daysRemaining = daysBetween(asOfDate, item.endDate);
    const remaining = item.remainingAmount;
    const remainingToNextTier = item.remainingToNextTier;
    const nextTierBonus = item.nextTierBonus;
    const requiredDailyAverage =
      daysRemaining > 0 ? Math.ceil(remaining / daysRemaining) : remaining;
    const achievementRate =
      item.targetAmount > 0 ? item.currentAmount / item.targetAmount : 0;

    return {
      id: item.id,
      insurerName: item.insurerName,
      campaignName: item.campaignName,
      applyMonth: item.applyMonth ?? asOfDate.slice(0, 7),
      performanceBasis: item.performanceBasis ?? "",
      campaignPeriod: `${item.startDate.replaceAll("-", ".")} ~ ${item.endDate.replaceAll("-", ".")}`,
      currentPerformance: item.currentAmount,
      campaignTarget: item.targetAmount,
      nextTierThreshold: item.nextTierThreshold,
      remainingToNextTier,
      nextTierBonus,
      achievementRate,
      remainingToTarget: remaining,
      expectedExtraRevenueOnAchieve: item.estimatedBonus,
      daysRemaining,
      requiredDailyAverage,
      isActive: item.isActive ?? true,
      aiPriority: mapPriority(item.priority),
      callToAction: incentiveCallToAction(
        item.insurerName,
        remainingToNextTier,
        nextTierBonus,
      ),
    };
  });

  const focus = mpActions.filter((m) => m.riskLevel === "focus");
  const watch = mpActions.filter((m) => m.riskLevel === "watch");
  const categoryRisk = mpActions.filter((m) => m.managementCategory === "risk");
  const categoryFocus = mpActions.filter(
    (m) => m.managementCategory === "focus",
  );
  const achievable = mpActions.filter(
    (m) => m.managementCategory === "achievable",
  );
  const atRisk = categoryRisk;
  const lowActivity = mpActions.filter((m) => m.recent7DayActivityCount < 10);
  const closing = campaignPressures
    .filter((c) => c.daysRemaining <= 14)
    .sort((a, b) => a.daysRemaining - b.daysRemaining);
  const focusInsurers = campaignPressures.filter(
    (c) => c.aiPriority === "priority",
  );

  const personItem = (
    mp: (typeof mpActions)[number],
    reason: string,
    talk: string,
    withBullets = false,
  ) => {
    const incentiveRemaining = mp.incentives.reduce(
      (sum, item) => sum + item.remainingToNextTier,
      0,
    );
    return {
      mpId: mp.id,
      mpName: mp.name,
      reason,
      suggestedTalk: talk,
      ...(withBullets
        ? {
            bullets: buildBriefingBullets({
              activityCount: mp.recent7DayActivityCount,
              incentiveRemaining,
              apcAchievementRate: mp.apc.achievementRate,
              scheduledConsultations: mp.scheduledConsultations,
            }),
          }
        : {}),
    };
  };

  const priorityPool =
    categoryFocus.length > 0 ? categoryFocus : focus.length > 0 ? focus : atRisk;

  const briefing = {
    title: "오늘의 지점 AI 브리핑",
    generatedAt: new Date().toISOString(),
    topPriorityStaff: priorityPool.slice(0, 3).map((mp) =>
      personItem(
        mp,
        `월 달성률 ${Math.round(mp.monthAchievementRate * 100)}%, APC 잔여 ${formatWon(mp.apc.remainingAmount)}.`,
        mp.managerOneLiner,
        true,
      ),
    ),
    lowActivityStaff: lowActivity.slice(0, 3).map((mp) =>
      personItem(
        mp,
        `최근 활동 ${mp.recent7DayActivityCount}건으로 활동량이 부족합니다.`,
        mp.managerOneLiner,
      ),
    ),
    achievableStaff: achievable.slice(0, 3).map((mp) =>
      personItem(
        mp,
        `월 목표까지 ${formatWon(mp.monthRemainingAmount)} — 단기 클로징 가능.`,
        mp.managerOneLiner,
        true,
      ),
    ),
    atRiskStaff: atRisk.slice(0, 3).map((mp) =>
      personItem(
        mp,
        `월 달성률 ${Math.round(mp.monthAchievementRate * 100)}%로 위험 구간입니다.`,
        mp.managerOneLiner,
      ),
    ),
    closingCampaigns: closing.slice(0, 3).map((c) => ({
      insurerId: c.id,
      insurerName: c.insurerName,
      reason: `다음 구간 잔여 ${formatWon(c.remainingToNextTier)}, 남은 기간 ${c.daysRemaining}일.`,
      suggestedTalk: c.callToAction,
    })),
    focusInsurers: focusInsurers.slice(0, 3).map((c) => ({
      insurerId: c.id,
      insurerName: c.insurerName,
      reason: `추가수익 +${formatWon(c.nextTierBonus)}, 다음 구간 잔여 ${formatWon(c.remainingToNextTier)}.`,
      suggestedTalk: `${c.insurerName} 우선 공략으로 오늘 브리핑하자.`,
    })),
    callTodayStaff: priorityPool.slice(0, 3).map((mp) =>
      personItem(
        mp,
        "집중관리 상태라 지점장 직접 케어가 필요합니다.",
        mp.managerOneLiner,
      ),
    ),
  };

  const recommendedActions = [...focus, ...watch, ...categoryRisk]
    .filter(
      (mp, index, list) => list.findIndex((item) => item.id === mp.id) === index,
    )
    .slice(0, 6)
    .map((mp) => ({
      id: `rec-${mp.id}`,
      mpName: mp.name,
      action: mp.todayPriorityAction,
      priority: mp.riskLevel,
    }));

  const branchApcRemaining = Math.max(apcCurrentTarget - apcCurrentTotal, 0);
  const branchAchievedAvg = yearAchievedPeriods;
  const periodsToParticipate = Math.max(
    YEAR_EVENT_PARTICIPATE_PERIODS - branchAchievedAvg,
    0,
  );

  const earliestProjected =
    mdrtRows
      .map((row) => row.projectedAchievementDate)
      .filter((value): value is string => Boolean(value))
      .sort()[0] ?? asOfDate;

  return {
    overview: {
      totalMpCount: latestBranch?.totalMpCount ?? members.length,
      activeMpCount: latestBranch?.activeMpCount ?? activeMembers.length,
      todayContracts: latestBranch?.dailyContractCount ?? 0,
      monthIntegratedPerformance:
        latestBranch?.monthlyAccumulatedPerformance ?? monthPerformanceTotal,
      monthTarget: monthTargetTotal,
      monthAchievementRate:
        monthTargetTotal > 0
          ? (latestBranch?.monthlyAccumulatedPerformance ?? monthPerformanceTotal) /
            monthTargetTotal
          : 0,
      mdrtProgressRate:
        mdrtTotalTarget > 0 ? mdrtTotalCurrent / mdrtTotalTarget : 0,
      apcCurrentPeriodProgressRate:
        apcCurrentTarget > 0 ? apcCurrentTotal / apcCurrentTarget : 0,
      yearTargetAchievedPeriods: branchAchievedAvg,
      asOfDate,
    },
    briefing,
    campaignPressures,
    mpActions,
    goals: {
      mdrt: {
        annualTarget: mdrtTotalTarget,
        currentPerformance: mdrtTotalCurrent,
        achievementRate:
          mdrtTotalTarget > 0 ? mdrtTotalCurrent / mdrtTotalTarget : 0,
        remainingAmount: Math.max(mdrtTotalTarget - mdrtTotalCurrent, 0),
        projectedAchievementDate: earliestProjected,
        paceOutlook:
          mdrtTotalTarget > 0 && mdrtTotalCurrent / mdrtTotalTarget >= 0.7
            ? "on_track"
            : mdrtTotalTarget > 0 && mdrtTotalCurrent / mdrtTotalTarget >= 0.45
              ? "at_risk"
              : "needs_push",
      },
      apc: {
        periodTarget: APC_PERIOD_TARGET,
        currentPeriodPerformance: Math.round(
          apcCurrentTotal / Math.max(currentApcRows.length, 1),
        ),
        remainingAmount: Math.round(
          branchApcRemaining / Math.max(currentApcRows.length, 1),
        ),
        achievedPeriodsThisYear: branchAchievedAvg,
        maxPeriods: APC_MAX_PERIODS,
        periodLabel: `${year} Period ${periodNow}`,
        remainingMessage: `이번 Period 달성까지 지점 평균 ${formatWon(
          Math.round(branchApcRemaining / Math.max(currentApcRows.length, 1)),
        )} 수준이 남았습니다.`,
      },
      yearTarget: {
        achievedPeriods: branchAchievedAvg,
        participateThreshold: YEAR_EVENT_PARTICIPATE_PERIODS,
        maxThreshold: APC_MAX_PERIODS,
        periodsToParticipate,
        periodsToMax: Math.max(APC_MAX_PERIODS - branchAchievedAvg, 0),
        participateMessage:
          periodsToParticipate > 0
            ? `${YEAR_EVENT_PARTICIPATE_PERIODS}개 달성까지 ${periodsToParticipate}개 남음 → 연도대상 참가 조건 근접`
            : "연도대상 참가 가능",
        maxMessage: "6개 달성 시 연도대상 최대 달성",
        statusLabel:
          periodsToParticipate > 0 ? "참가 조건 근접" : "참가 가능",
      },
    },
    recommendedActions,
  };
}
