export type CustomerStatus =
  | "VIP"
  | "계약예정"
  | "리쿠르팅 가능"
  | "소개가능"
  | "유지관리";

export type CustomerGrade = "다이아몬드" | "골드" | "실버" | "일반";

export type ContractStatus = "계약완료" | "계약진행" | "미계약";

export type ConsultationType =
  | "전화상담"
  | "방문상담"
  | "화상미팅"
  | "계약상담"
  | "사후관리";

export type Consultation = {
  id: string;
  date: string;
  type: ConsultationType;
  mpName: string;
  summary: string;
  nextAction?: string;
};

export type Customer = {
  id: string;
  name: string;
  phone: string;
  email: string;
  company: string;
  jobTitle: string;
  region: string;
  assignedMp: string;
  referrer: string;
  grade: CustomerGrade;
  contractStatus: ContractStatus;
  monthlyPremium: number;
  interestedProducts: string[];
  nextConsultationDate: string;
  recentMemo: string;
  status: CustomerStatus;
  tags: string[];
  lastContact: string;
  registeredAt: string;
  consultations: Consultation[];
};

export type CreateCustomerInput = {
  name: string;
  phone: string;
  email?: string;
  company?: string;
  jobTitle?: string;
  region?: string;
  assignedMp?: string;
  referrer?: string;
  grade?: CustomerGrade;
  contractStatus?: ContractStatus;
  monthlyPremium?: number;
  interestedProducts?: string[];
  nextConsultationDate?: string;
  recentMemo?: string;
  status?: CustomerStatus;
  tags?: string[];
  lastContact?: string;
};

export type UpdateCustomerInput = Partial<CreateCustomerInput>;

export type CreateConsultationInput = {
  customerId: string;
  type: ConsultationType;
  mpName?: string;
  summary: string;
  nextAction?: string;
  consultedAt?: string;
};

export const CUSTOMER_STATUSES: CustomerStatus[] = [
  "VIP",
  "계약예정",
  "리쿠르팅 가능",
  "소개가능",
  "유지관리",
];

export const CUSTOMER_GRADES: CustomerGrade[] = [
  "다이아몬드",
  "골드",
  "실버",
  "일반",
];

export const CONTRACT_STATUSES: ContractStatus[] = [
  "계약완료",
  "계약진행",
  "미계약",
];

export const CONSULTATION_TYPES: ConsultationType[] = [
  "전화상담",
  "방문상담",
  "화상미팅",
  "계약상담",
  "사후관리",
];

export const STATUS_STYLES: Record<
  CustomerStatus,
  { bg: string; text: string; border: string; dot: string }
> = {
  VIP: {
    bg: "bg-[#C8102E]/10",
    text: "text-[#C8102E]",
    border: "border-[#C8102E]/20",
    dot: "bg-[#C8102E]",
  },
  계약예정: {
    bg: "bg-amber-500/10",
    text: "text-amber-700",
    border: "border-amber-500/20",
    dot: "bg-amber-500",
  },
  "리쿠르팅 가능": {
    bg: "bg-sky-500/10",
    text: "text-sky-700",
    border: "border-sky-500/20",
    dot: "bg-sky-500",
  },
  소개가능: {
    bg: "bg-emerald-500/10",
    text: "text-emerald-700",
    border: "border-emerald-500/20",
    dot: "bg-emerald-500",
  },
  유지관리: {
    bg: "bg-slate-500/10",
    text: "text-slate-600",
    border: "border-slate-500/20",
    dot: "bg-slate-400",
  },
};

export const GRADE_STYLES: Record<CustomerGrade, { bg: string; text: string }> =
  {
    다이아몬드: { bg: "bg-violet-500/10", text: "text-violet-700" },
    골드: { bg: "bg-amber-500/10", text: "text-amber-700" },
    실버: { bg: "bg-slate-400/15", text: "text-slate-600" },
    일반: { bg: "bg-canvas", text: "text-ink-muted" },
  };

export const CONTRACT_STYLES: Record<
  ContractStatus,
  { bg: string; text: string }
> = {
  계약완료: { bg: "bg-emerald-500/10", text: "text-emerald-700" },
  계약진행: { bg: "bg-amber-500/10", text: "text-amber-700" },
  미계약: { bg: "bg-slate-500/10", text: "text-slate-600" },
};

export function formatPremium(amount: number) {
  if (amount <= 0) return "—";
  return `${amount.toLocaleString("ko-KR")}원`;
}

export function formatDate(value: string) {
  if (!value || value === "-") return "—";
  return value.replaceAll("-", ".");
}
