import type {
  ConsultationRow,
  CustomerInsert,
  CustomerRow,
  CustomerUpdate,
} from "@/types/database";
import type {
  Consultation,
  ConsultationType,
  ContractStatus,
  CreateCustomerInput,
  Customer,
  CustomerGrade,
  CustomerStatus,
  UpdateCustomerInput,
} from "@/lib/customers/types";

type CustomerWithConsultations = CustomerRow & {
  consultations?: ConsultationRow[] | null;
};

function asStatus(value: string): CustomerStatus {
  return value as CustomerStatus;
}

function asGrade(value: string): CustomerGrade {
  return value as CustomerGrade;
}

function asContractStatus(value: string): ContractStatus {
  return value as ContractStatus;
}

function asConsultationType(value: string): ConsultationType {
  return value as ConsultationType;
}

function emptyToDash(value: string | null | undefined) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : "-";
}

function formatConsultationDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  const hh = String(date.getHours()).padStart(2, "0");
  const min = String(date.getMinutes()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd} ${hh}:${min}`;
}

export function mapConsultation(row: ConsultationRow): Consultation {
  return {
    id: row.id,
    date: formatConsultationDate(row.consulted_at),
    type: asConsultationType(row.type),
    mpName: emptyToDash(row.mp_name),
    summary: row.summary,
    nextAction: row.next_action ?? undefined,
  };
}

export function mapCustomer(row: CustomerWithConsultations): Customer {
  const consultations = [...(row.consultations ?? [])]
    .sort(
      (a, b) =>
        new Date(b.consulted_at).getTime() - new Date(a.consulted_at).getTime(),
    )
    .map(mapConsultation);

  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    email: emptyToDash(row.email),
    company: emptyToDash(row.company),
    jobTitle: emptyToDash(row.job_title),
    region: emptyToDash(row.region),
    assignedMp: emptyToDash(row.assigned_mp) === "-" ? "미배정" : emptyToDash(row.assigned_mp),
    referrer: emptyToDash(row.referrer) === "-" ? "직접유입" : emptyToDash(row.referrer),
    grade: asGrade(row.grade),
    contractStatus: asContractStatus(row.contract_status),
    monthlyPremium: row.monthly_premium,
    interestedProducts: row.interested_products ?? [],
    nextConsultationDate: row.next_consultation_date ?? "",
    recentMemo: row.recent_memo?.trim() || "등록된 상담 메모가 없습니다.",
    status: asStatus(row.status),
    tags: row.tags ?? [],
    lastContact: row.last_contact ?? row.registered_at,
    registeredAt: row.registered_at,
    consultations,
  };
}

export function toCustomerInsert(input: CreateCustomerInput): CustomerInsert {
  const today = new Date().toISOString().slice(0, 10);

  return {
    name: input.name.trim(),
    phone: input.phone.trim(),
    email: input.email?.trim() || null,
    company: input.company?.trim() || null,
    job_title: input.jobTitle?.trim() || null,
    region: input.region?.trim() || null,
    assigned_mp: input.assignedMp?.trim() || null,
    referrer: input.referrer?.trim() || null,
    grade: input.grade ?? "일반",
    contract_status: input.contractStatus ?? "미계약",
    monthly_premium: input.monthlyPremium ?? 0,
    interested_products: input.interestedProducts ?? [],
    next_consultation_date: input.nextConsultationDate || today,
    recent_memo: input.recentMemo?.trim() || "신규 등록 고객입니다.",
    status: input.status ?? "유지관리",
    tags: input.tags ?? ["신규"],
    last_contact: input.lastContact || today,
    registered_at: today,
  };
}

export function toCustomerUpdate(input: UpdateCustomerInput): CustomerUpdate {
  const update: CustomerUpdate = {};

  if (input.name !== undefined) update.name = input.name.trim();
  if (input.phone !== undefined) update.phone = input.phone.trim();
  if (input.email !== undefined) update.email = input.email.trim() || null;
  if (input.company !== undefined) update.company = input.company.trim() || null;
  if (input.jobTitle !== undefined) {
    update.job_title = input.jobTitle.trim() || null;
  }
  if (input.region !== undefined) update.region = input.region.trim() || null;
  if (input.assignedMp !== undefined) {
    update.assigned_mp = input.assignedMp.trim() || null;
  }
  if (input.referrer !== undefined) {
    update.referrer = input.referrer.trim() || null;
  }
  if (input.grade !== undefined) update.grade = input.grade;
  if (input.contractStatus !== undefined) {
    update.contract_status = input.contractStatus;
  }
  if (input.monthlyPremium !== undefined) {
    update.monthly_premium = input.monthlyPremium;
  }
  if (input.interestedProducts !== undefined) {
    update.interested_products = input.interestedProducts;
  }
  if (input.nextConsultationDate !== undefined) {
    update.next_consultation_date = input.nextConsultationDate || null;
  }
  if (input.recentMemo !== undefined) {
    update.recent_memo = input.recentMemo.trim() || null;
  }
  if (input.status !== undefined) update.status = input.status;
  if (input.tags !== undefined) update.tags = input.tags;
  if (input.lastContact !== undefined) {
    update.last_contact = input.lastContact || null;
  }

  return update;
}
