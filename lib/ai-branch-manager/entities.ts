/** Domain entities mapped from Supabase AI Branch Manager tables. */

export type MpMemberStatus = "active" | "inactive" | "leave";
export type IncentivePriority = "high" | "medium" | "low";
export type MdrtStatus = "on_track" | "attention" | "risk" | "achieved";
export type AiActionCategory =
  | "activity"
  | "performance"
  | "incentive"
  | "mdrt"
  | "apc"
  | "recruiting"
  | "consultation";
export type AiActionStatus = "pending" | "completed" | "dismissed";

export type MpMember = {
  id: string;
  name: string;
  teamName: string;
  branchName: string;
  status: MpMemberStatus;
  joinDate: string | null;
  phone: string | null;
  email: string | null;
  position: string | null;
  managerName: string | null;
  annualMdrtTarget: number;
  apcAnnualTarget: number;
  createdAt: string;
  updatedAt: string;
};

export type MpPerformance = {
  id: string;
  mpId: string;
  year: number;
  month: number;
  totalPerformance: number;
  monthlyTarget: number;
  achievementRate: number;
  newContractCount: number;
  monthlyPremium: number;
  anp: number;
  activeDays: number;
  activityCount: number;
  consultationCount: number;
  contractCount: number;
  createdAt: string;
  updatedAt: string;
};

export type InsurerIncentive = {
  id: string;
  insurerName: string;
  campaignName: string;
  startDate: string;
  endDate: string;
  targetAmount: number;
  currentAmount: number;
  remainingAmount: number;
  estimatedBonus: number;
  priority: IncentivePriority;
  description: string | null;
  applyMonth: string | null;
  performanceBasis: string | null;
  nextTierThreshold: number;
  remainingToNextTier: number;
  nextTierBonus: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type MpIncentiveProgress = {
  id: string;
  mpId: string;
  incentiveId: string;
  currentAmount: number;
  targetAmount: number;
  achievementRate: number;
  remainingAmount: number;
  estimatedBonus: number;
  createdAt: string;
  updatedAt: string;
};

export type MdrtProgress = {
  id: string;
  mpId: string;
  year: number;
  targetAmount: number;
  currentAmount: number;
  achievementRate: number;
  remainingAmount: number;
  requiredMonthlyAverage: number;
  projectedAmount: number;
  projectedAchievementDate: string | null;
  status: MdrtStatus;
  createdAt: string;
  updatedAt: string;
};

export type DailyMpAction = {
  id: string;
  mpId: string;
  date: string;
  managerName: string | null;
  scheduledConsultations: number;
  pendingCustomers: number;
  recontactCustomers: number;
  activityCount: number;
  todayActions: string[];
  priorityAction: string | null;
  status: "open" | "in_progress" | "done";
  createdAt: string;
  updatedAt: string;
};

export type ApcProgress = {
  id: string;
  mpId: string;
  year: number;
  period: number;
  periodStart: string;
  periodEnd: string;
  targetAmount: number;
  currentAmount: number;
  achievementRate: number;
  remainingAmount: number;
  achieved: boolean;
  createdAt: string;
  updatedAt: string;
};

export type BranchDailyStats = {
  id: string;
  branchName: string;
  date: string;
  activeMpCount: number;
  totalMpCount: number;
  dailyContractCount: number;
  dailyPerformance: number;
  monthlyAccumulatedPerformance: number;
  monthlyTarget: number;
  activityCount: number;
  consultationCount: number;
  createdAt: string;
  updatedAt: string;
};

export type AiManagerAction = {
  id: string;
  mpId: string;
  date: string;
  priority: IncentivePriority;
  category: AiActionCategory;
  reason: string;
  recommendedAction: string;
  message: string;
  status: AiActionStatus;
  createdAt: string;
};

export type CreateMpMemberInput = {
  name: string;
  teamName: string;
  branchName?: string;
  status?: MpMemberStatus;
  joinDate?: string | null;
  phone?: string | null;
  email?: string | null;
  position?: string | null;
  managerName?: string | null;
  annualMdrtTarget?: number;
  apcAnnualTarget?: number;
};

export type UpsertMpPerformanceInput = {
  mpId: string;
  year: number;
  month: number;
  totalPerformance: number;
  monthlyTarget: number;
  newContractCount?: number;
  monthlyPremium?: number;
  anp?: number;
  activeDays?: number;
  activityCount?: number;
  consultationCount?: number;
  contractCount?: number;
};

export type CreateInsurerIncentiveInput = {
  insurerName: string;
  campaignName: string;
  startDate: string;
  endDate: string;
  targetAmount: number;
  currentAmount?: number;
  estimatedBonus?: number;
  priority?: IncentivePriority;
  description?: string | null;
  applyMonth?: string | null;
  performanceBasis?: string | null;
  nextTierThreshold?: number | null;
  nextTierBonus?: number;
  isActive?: boolean;
};

export type UpsertDailyMpActionInput = {
  mpId: string;
  date: string;
  managerName?: string | null;
  scheduledConsultations?: number;
  pendingCustomers?: number;
  recontactCustomers?: number;
  activityCount?: number;
  todayActions?: string[];
  priorityAction?: string | null;
  status?: "open" | "in_progress" | "done";
};

export type UpsertMpIncentiveProgressInput = {
  mpId: string;
  incentiveId: string;
  currentAmount: number;
  targetAmount: number;
  estimatedBonus?: number;
};

export type UpsertMdrtProgressInput = {
  mpId: string;
  year: number;
  targetAmount: number;
  currentAmount: number;
  requiredMonthlyAverage?: number;
  projectedAmount?: number;
  status?: MdrtStatus;
};

export type UpsertApcProgressInput = {
  mpId: string;
  year: number;
  period: number;
  periodStart: string;
  periodEnd: string;
  targetAmount?: number;
  currentAmount: number;
  achieved?: boolean;
};
