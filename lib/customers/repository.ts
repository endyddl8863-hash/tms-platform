import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import {
  mapConsultation,
  mapCustomer,
  toCustomerInsert,
  toCustomerUpdate,
} from "@/lib/customers/mappers";
import type {
  Consultation,
  CreateConsultationInput,
  CreateCustomerInput,
  Customer,
  UpdateCustomerInput,
} from "@/lib/customers/types";

export type CustomersClient = SupabaseClient<Database>;

export class CustomersRepositoryError extends Error {
  constructor(
    message: string,
    readonly cause?: unknown,
  ) {
    super(message);
    this.name = "CustomersRepositoryError";
  }
}

function throwRepoError(message: string, error: unknown): never {
  const detail =
    error && typeof error === "object" && "message" in error
      ? String((error as { message: string }).message)
      : undefined;

  throw new CustomersRepositoryError(
    detail ? `${message}: ${detail}` : message,
    error,
  );
}

const CUSTOMER_SELECT = `
  *,
  consultations (
    id,
    customer_id,
    consulted_at,
    type,
    mp_name,
    summary,
    next_action,
    created_at
  )
`;

export async function listCustomers(
  client: CustomersClient,
): Promise<Customer[]> {
  const { data, error } = await client
    .from("customers")
    .select(CUSTOMER_SELECT)
    .order("created_at", { ascending: false });

  if (error) throwRepoError("고객 목록을 불러오지 못했습니다", error);
  return (data ?? []).map(mapCustomer);
}

export async function getCustomer(
  client: CustomersClient,
  id: string,
): Promise<Customer | null> {
  const { data, error } = await client
    .from("customers")
    .select(CUSTOMER_SELECT)
    .eq("id", id)
    .maybeSingle();

  if (error) throwRepoError("고객 정보를 불러오지 못했습니다", error);
  return data ? mapCustomer(data) : null;
}

export async function createCustomer(
  client: CustomersClient,
  input: CreateCustomerInput,
): Promise<Customer> {
  const payload = toCustomerInsert(input);

  const { data: customer, error } = await client
    .from("customers")
    .insert(payload)
    .select("*")
    .single();

  if (error || !customer) {
    throwRepoError("고객을 등록하지 못했습니다", error);
  }

  const { error: consultationError } = await client.from("consultations").insert({
    customer_id: customer.id,
    type: "전화상담",
    mp_name: payload.assigned_mp,
    summary: "고객이 신규 등록되었습니다.",
    consulted_at: new Date().toISOString(),
  });

  if (consultationError) {
    throwRepoError("고객은 등록되었지만 상담 이력을 만들지 못했습니다", consultationError);
  }

  const created = await getCustomer(client, customer.id);
  if (!created) {
    throw new CustomersRepositoryError("등록된 고객을 다시 조회하지 못했습니다.");
  }

  return created;
}

export async function updateCustomer(
  client: CustomersClient,
  id: string,
  input: UpdateCustomerInput,
): Promise<Customer> {
  const payload = toCustomerUpdate(input);

  const { error } = await client.from("customers").update(payload).eq("id", id);
  if (error) throwRepoError("고객 정보를 수정하지 못했습니다", error);

  const updated = await getCustomer(client, id);
  if (!updated) {
    throw new CustomersRepositoryError("수정된 고객을 다시 조회하지 못했습니다.");
  }

  return updated;
}

export async function deleteCustomer(
  client: CustomersClient,
  id: string,
): Promise<void> {
  const { error } = await client.from("customers").delete().eq("id", id);
  if (error) throwRepoError("고객을 삭제하지 못했습니다", error);
}

export async function listConsultations(
  client: CustomersClient,
  customerId: string,
): Promise<Consultation[]> {
  const { data, error } = await client
    .from("consultations")
    .select("*")
    .eq("customer_id", customerId)
    .order("consulted_at", { ascending: false });

  if (error) throwRepoError("상담 이력을 불러오지 못했습니다", error);
  return (data ?? []).map(mapConsultation);
}

export async function createConsultation(
  client: CustomersClient,
  input: CreateConsultationInput,
): Promise<Consultation> {
  const consultedAt = input.consultedAt ?? new Date().toISOString();

  const { data, error } = await client
    .from("consultations")
    .insert({
      customer_id: input.customerId,
      type: input.type,
      mp_name: input.mpName ?? null,
      summary: input.summary.trim(),
      next_action: input.nextAction?.trim() || null,
      consulted_at: consultedAt,
    })
    .select("*")
    .single();

  if (error || !data) {
    throwRepoError("상담 기록을 등록하지 못했습니다", error);
  }

  const today = consultedAt.slice(0, 10);
  const { error: customerError } = await client
    .from("customers")
    .update({
      last_contact: today,
      recent_memo: input.summary.trim(),
    })
    .eq("id", input.customerId);

  if (customerError) {
    throwRepoError("상담은 저장되었지만 고객 메모를 갱신하지 못했습니다", customerError);
  }

  return mapConsultation(data);
}

export async function refreshCustomer(
  client: CustomersClient,
  id: string,
): Promise<Customer> {
  const customer = await getCustomer(client, id);
  if (!customer) {
    throw new CustomersRepositoryError("고객 정보를 다시 불러오지 못했습니다.");
  }
  return customer;
}
