export type {
  AiBranchManagerDashboard,
  BranchAiBriefing,
  BranchApcRollup,
  BranchDailyOverview,
  BranchMdrtRollup,
  BranchYearTargetRollup,
  BriefingInsurerItem,
  BriefingPersonItem,
  CampaignPriority,
  CampaignPriorityMeta,
  InsurerCampaignPressure,
  IntegratedGoals,
  MpApcProgress,
  MpDailyAction,
  MpMdrtProgress,
  PaceOutlook,
  PaceOutlookMeta,
  RecommendedActionItem,
  RiskLevel,
  RiskLevelMeta,
  MpManagementCategory,
  MpManagementFilter,
  MpIncentiveSnapshot,
  ManagementCategoryMeta,
} from "@/lib/ai-branch-manager/types";

export type {
  AiManagerAction,
  ApcProgress,
  BranchDailyStats,
  CreateInsurerIncentiveInput,
  CreateMpMemberInput,
  InsurerIncentive,
  MdrtProgress,
  MpIncentiveProgress,
  MpMember,
  MpPerformance,
  UpsertApcProgressInput,
  UpsertMdrtProgressInput,
  UpsertMpIncentiveProgressInput,
  UpsertMpPerformanceInput,
} from "@/lib/ai-branch-manager/entities";

export {
  APC_MAX_PERIODS,
  APC_PERIOD_TARGET,
  CAMPAIGN_PRIORITY_META,
  MANAGEMENT_FILTER_META,
  MANAGER_ACTION_BUTTONS,
  MANAGER_ACTION_RECORD_PREFIX,
  PACE_OUTLOOK_META,
  RISK_LEVEL_META,
  YEAR_EVENT_PARTICIPATE_PERIODS,
} from "@/lib/ai-branch-manager/types";

export type {
  ManagerActionKind,
  MpDailyActionStatus,
} from "@/lib/ai-branch-manager/types";

export { MOCK_AI_BRANCH_MANAGER_DASHBOARD } from "@/lib/ai-branch-manager/mock-data";

/** Client-safe repository API (no next/headers). */
export {
  getAIActions,
  getAPCProgress,
  getBranchDailyStats,
  getDailyMpActions,
  getInsurerIncentives,
  getMDRTProgress,
  getMPIncentiveProgress,
  getMPMembers,
  getMPPerformance,
  createMpMember,
  createInsurerIncentive,
  updateInsurerIncentiveAmounts,
  upsertApcProgress,
  upsertDailyMpAction,
  upsertMdrtProgress,
  upsertMpIncentiveProgress,
  upsertMpPerformance,
  recordDailyManagerAction,
} from "@/lib/ai-branch-manager/repository";

export {
  formatDateDot,
  formatPercent,
  formatWon,
} from "@/lib/ai-branch-manager/format";
