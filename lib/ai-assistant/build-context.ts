import type { Consultation, Customer } from "@/lib/customers";

export type AiCustomerContext = {
  id: string;
  name: string;
  phone: string;
  email: string;
  company: string;
  jobTitle: string;
  region: string;
  status: string;
  grade: string;
  contractStatus: string;
  monthlyPremium: number;
  interestedProducts: string[];
  tags: string[];
  referrer: string;
  registeredAt: string;
};

export type AiConsultationContext = {
  id: string;
  date: string;
  type: string;
  mpName: string;
  summary: string;
  nextAction: string | null;
};

export type AiNoteContext = {
  source: "recent_memo" | "consultation";
  content: string;
  date: string | null;
  mpName: string | null;
};

/**
 * Payload shape prepared for a future OpenAI call.
 * Keep this structure stable so the API layer can send it as-is.
 */
export type AiAssistantPayload = {
  customer: AiCustomerContext;
  assignedMp: string;
  memo: string;
  contractScheduledDate: string | null;
  lastConsultationDate: string | null;
  consultations: AiConsultationContext[];
  notes: AiNoteContext[];
  meta: {
    generatedAt: string;
    source: "supabase";
    version: "1.0";
  };
};

function emptyToNull(value: string | null | undefined) {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed === "-" || trimmed === "등록된 상담 메모가 없습니다.") {
    return null;
  }
  return trimmed;
}

function mapConsultation(item: Consultation): AiConsultationContext {
  return {
    id: item.id,
    date: item.date,
    type: item.type,
    mpName: item.mpName,
    summary: item.summary,
    nextAction: item.nextAction ?? null,
  };
}

export function buildAiAssistantPayload(customer: Customer): AiAssistantPayload {
  const memo = emptyToNull(customer.recentMemo) ?? "";
  const notes: AiNoteContext[] = [];

  if (memo) {
    notes.push({
      source: "recent_memo",
      content: memo,
      date: emptyToNull(customer.lastContact),
      mpName: emptyToNull(customer.assignedMp),
    });
  }

  for (const consultation of customer.consultations) {
    notes.push({
      source: "consultation",
      content: consultation.summary,
      date: consultation.date,
      mpName: consultation.mpName,
    });
  }

  return {
    customer: {
      id: customer.id,
      name: customer.name,
      phone: customer.phone,
      email: customer.email,
      company: customer.company,
      jobTitle: customer.jobTitle,
      region: customer.region,
      status: customer.status,
      grade: customer.grade,
      contractStatus: customer.contractStatus,
      monthlyPremium: customer.monthlyPremium,
      interestedProducts: customer.interestedProducts,
      tags: customer.tags,
      referrer: customer.referrer,
      registeredAt: customer.registeredAt,
    },
    assignedMp: customer.assignedMp,
    memo,
    contractScheduledDate: emptyToNull(customer.nextConsultationDate),
    lastConsultationDate: emptyToNull(customer.lastContact),
    consultations: customer.consultations.map(mapConsultation),
    notes,
    meta: {
      generatedAt: new Date().toISOString(),
      source: "supabase",
      version: "1.0",
    },
  };
}
