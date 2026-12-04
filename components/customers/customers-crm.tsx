"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ContractBadge,
  GradeBadge,
  StatusBadge,
} from "@/components/customers/status-badge";
import { CloseIcon, SearchIcon } from "@/components/icons";
import {
  CONSULTATION_TYPES,
  CONTRACT_STATUSES,
  CUSTOMER_GRADES,
  CUSTOMER_STATUSES,
  createConsultation,
  createCustomer,
  deleteCustomer,
  formatDate,
  formatPremium,
  listCustomers,
  refreshCustomer,
  updateCustomer,
  type ConsultationType,
  type ContractStatus,
  type Customer,
  type CustomerGrade,
  type CustomerStatus,
} from "@/lib/customers";
import { createClient } from "@/lib/supabase/client";
import { hasSupabasePublicEnv } from "@/lib/supabase/env";

function PlusIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
      <path strokeLinecap="round" d="M12 5v14M5 12h14" />
    </svg>
  );
}

function NoteIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75} aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M7 4.5h7.5L18.5 8.5V19a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 19V6A1.5 1.5 0 0 1 7 4.5Z" />
      <path strokeLinecap="round" d="M14 4.5V8h4M8.5 12h7M8.5 15.5h5" />
    </svg>
  );
}

function MessageIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75} aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v7A2.5 2.5 0 0 1 16.5 16H10l-4 3.5V16H7.5A2.5 2.5 0 0 1 5 13.5v-7Z" />
    </svg>
  );
}

function CalendarIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75} aria-hidden>
      <rect x="3.5" y="5" width="17" height="15" rx="2" />
      <path strokeLinecap="round" d="M8 3.5v3M16 3.5v3M3.5 10h17" />
    </svg>
  );
}

function ContractIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75} aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 4.5h6.5L18.5 8.5V19a1.5 1.5 0 0 1-1.5 1.5H8A1.5 1.5 0 0 1 6.5 19V6A1.5 1.5 0 0 1 8 4.5Z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="m9.5 13.5 1.8 1.8 3.7-4" />
    </svg>
  );
}

const fieldClassName =
  "h-10 w-full rounded-xl border border-line bg-canvas/50 px-3 text-sm outline-none focus:border-brand/40 focus:bg-surface focus:shadow-[0_0_0_3px_var(--ring)]";

const emptyCreateForm = {
  name: "",
  phone: "",
  assignedMp: "",
  referrer: "",
  status: "유지관리" as CustomerStatus,
  recentMemo: "",
};

type EditForm = {
  name: string;
  phone: string;
  company: string;
  jobTitle: string;
  region: string;
  assignedMp: string;
  referrer: string;
  grade: CustomerGrade;
  contractStatus: ContractStatus;
  monthlyPremium: string;
  interestedProducts: string;
  nextConsultationDate: string;
  status: CustomerStatus;
  recentMemo: string;
};

type ConsultForm = {
  type: ConsultationType;
  mpName: string;
  summary: string;
  nextAction: string;
};

function toEditForm(customer: Customer): EditForm {
  return {
    name: customer.name,
    phone: customer.phone,
    company: customer.company === "-" ? "" : customer.company,
    jobTitle: customer.jobTitle === "-" ? "" : customer.jobTitle,
    region: customer.region === "-" ? "" : customer.region,
    assignedMp: customer.assignedMp === "미배정" ? "" : customer.assignedMp,
    referrer: customer.referrer === "직접유입" ? "" : customer.referrer,
    grade: customer.grade,
    contractStatus: customer.contractStatus,
    monthlyPremium: String(customer.monthlyPremium || ""),
    interestedProducts: customer.interestedProducts.join(", "),
    nextConsultationDate: customer.nextConsultationDate || "",
    status: customer.status,
    recentMemo:
      customer.recentMemo === "등록된 상담 메모가 없습니다."
        ? ""
        : customer.recentMemo,
  };
}

export function CustomersCrm() {
  const configured = hasSupabasePublicEnv();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<CustomerStatus | "전체">("전체");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [consultOpen, setConsultOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [loading, setLoading] = useState(configured);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(
    configured
      ? null
      : "Supabase 환경 변수가 설정되지 않았습니다. .env.local에 NEXT_PUBLIC_SUPABASE_URL과 NEXT_PUBLIC_SUPABASE_ANON_KEY를 입력하세요.",
  );
  const [form, setForm] = useState(emptyCreateForm);
  const [editForm, setEditForm] = useState<EditForm | null>(null);
  const [consultForm, setConsultForm] = useState<ConsultForm>({
    type: "전화상담",
    mpName: "",
    summary: "",
    nextAction: "",
  });

  function replaceCustomer(updated: Customer) {
    setCustomers((prev) => {
      const next = prev.map((item) => (item.id === updated.id ? updated : item));
      return next;
    });
  }

  useEffect(() => {
    if (!configured) {
      return;
    }

    let cancelled = false;

    async function loadCustomers() {
      setLoading(true);
      setError(null);

      try {
        const supabase = createClient();
        const data = await listCustomers(supabase);
        if (cancelled) return;
        setCustomers(data);
        setSelectedId((current) => current ?? data[0]?.id ?? null);
      } catch (err) {
        if (cancelled) return;
        const message =
          err instanceof Error
            ? err.message
            : "고객 데이터를 불러오지 못했습니다.";
        setError(message);
        setCustomers([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadCustomers();

    return () => {
      cancelled = true;
    };
  }, [configured]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return customers.filter((customer) => {
      const matchesStatus =
        statusFilter === "전체" || customer.status === statusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      const haystack = [
        customer.name,
        customer.phone,
        customer.company,
        customer.assignedMp,
        customer.referrer,
        customer.region,
        customer.id,
        ...customer.interestedProducts,
        ...customer.tags,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [customers, query, statusFilter]);

  const selected =
    customers.find((customer) => customer.id === selectedId) ??
    filtered[0] ??
    null;

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { 전체: customers.length };
    for (const status of CUSTOMER_STATUSES) {
      counts[status] = customers.filter((c) => c.status === status).length;
    }
    return counts;
  }, [customers]);

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(null), 2200);
  }

  function openDetail(customer: Customer) {
    setSelectedId(customer.id);
    setDetailOpen(true);
  }

  function openEdit() {
    if (!selected) return;
    setEditForm(toEditForm(selected));
    setEditOpen(true);
  }

  function openConsult() {
    if (!selected) return;
    setConsultForm({
      type: "전화상담",
      mpName: selected.assignedMp === "미배정" ? "" : selected.assignedMp,
      summary: "",
      nextAction: "",
    });
    setConsultOpen(true);
  }

  function handleQuickAction(id: string, label: string) {
    if (!selected) return;
    if (id === "consult") {
      openConsult();
      return;
    }
    showToast(`${selected.name} · ${label} 기능을 준비 중입니다.`);
  }

  async function handleAddCustomer(event: React.FormEvent) {
    event.preventDefault();
    if (!form.name.trim() || !form.phone.trim() || saving) return;
    if (!configured) {
      showToast("Supabase 환경 변수를 먼저 설정하세요.");
      return;
    }

    setSaving(true);
    try {
      const supabase = createClient();
      const created = await createCustomer(supabase, {
        name: form.name.trim(),
        phone: form.phone.trim(),
        assignedMp: form.assignedMp.trim() || undefined,
        referrer: form.referrer.trim() || undefined,
        status: form.status,
        recentMemo: form.recentMemo.trim() || undefined,
        tags: ["신규"],
      });

      setCustomers((prev) => [created, ...prev]);
      setSelectedId(created.id);
      setDetailOpen(true);
      setAddOpen(false);
      setForm(emptyCreateForm);
      showToast(`${created.name} 고객이 등록되었습니다.`);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "고객 등록에 실패했습니다.";
      showToast(message);
    } finally {
      setSaving(false);
    }
  }

  async function handleUpdateCustomer(event: React.FormEvent) {
    event.preventDefault();
    if (!selected || !editForm || saving) return;

    setSaving(true);
    try {
      const supabase = createClient();
      const premium = Number(editForm.monthlyPremium.replace(/,/g, "")) || 0;
      const products = editForm.interestedProducts
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);

      const updated = await updateCustomer(supabase, selected.id, {
        name: editForm.name.trim(),
        phone: editForm.phone.trim(),
        company: editForm.company.trim(),
        jobTitle: editForm.jobTitle.trim(),
        region: editForm.region.trim(),
        assignedMp: editForm.assignedMp.trim(),
        referrer: editForm.referrer.trim(),
        grade: editForm.grade,
        contractStatus: editForm.contractStatus,
        monthlyPremium: premium,
        interestedProducts: products,
        nextConsultationDate: editForm.nextConsultationDate,
        status: editForm.status,
        recentMemo: editForm.recentMemo.trim(),
      });

      replaceCustomer(updated);
      setEditOpen(false);
      showToast(`${updated.name} 정보가 수정되었습니다.`);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "고객 수정에 실패했습니다.";
      showToast(message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteCustomer() {
    if (!selected || saving) return;
    const confirmed = window.confirm(
      `"${selected.name}" 고객을 삭제할까요?\n상담 이력도 함께 삭제됩니다.`,
    );
    if (!confirmed) return;

    setSaving(true);
    try {
      const supabase = createClient();
      const deletedId = selected.id;
      const deletedName = selected.name;
      await deleteCustomer(supabase, deletedId);

      setCustomers((prev) => {
        const next = prev.filter((item) => item.id !== deletedId);
        setSelectedId(next[0]?.id ?? null);
        return next;
      });
      setDetailOpen(false);
      showToast(`${deletedName} 고객이 삭제되었습니다.`);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "고객 삭제에 실패했습니다.";
      showToast(message);
    } finally {
      setSaving(false);
    }
  }

  async function handleAddConsultation(event: React.FormEvent) {
    event.preventDefault();
    if (!selected || !consultForm.summary.trim() || saving) return;

    setSaving(true);
    try {
      const supabase = createClient();
      await createConsultation(supabase, {
        customerId: selected.id,
        type: consultForm.type,
        mpName: consultForm.mpName.trim() || selected.assignedMp,
        summary: consultForm.summary.trim(),
        nextAction: consultForm.nextAction.trim() || undefined,
      });

      const refreshed = await refreshCustomer(supabase, selected.id);
      replaceCustomer(refreshed);
      setConsultOpen(false);
      showToast("상담 기록이 저장되었습니다.");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "상담 기록 저장에 실패했습니다.";
      showToast(message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-[1440px] space-y-5">
      {error ? (
        <div className="animate-fade-up rounded-2xl border border-amber-500/25 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {error}
        </div>
      ) : null}

      <section className="animate-fade-up overflow-hidden rounded-2xl border border-line bg-surface shadow-[var(--shadow-sm)]">
        <div className="relative px-5 py-5 sm:px-7 sm:py-6">
          <div className="pointer-events-none absolute inset-y-0 right-0 w-1/2 bg-[radial-gradient(ellipse_at_top_right,rgba(200,16,46,0.08),transparent_60%)]" />
          <div className="relative flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.14em] text-brand uppercase">
                Customer Relationship
              </p>
              <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-ink sm:text-[28px]">
                고객관리
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-ink-muted">
                Supabase에 저장된 고객을 조회하고, 등록·수정·삭제·상담 이력을 관리하세요.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="rounded-xl border border-line bg-canvas/60 px-3.5 py-2">
                <p className="text-[10px] font-medium text-ink-subtle">전체 고객</p>
                <p className="text-lg font-bold text-ink">{customers.length}</p>
              </div>
              <button
                type="button"
                onClick={() => setAddOpen(true)}
                disabled={!configured || loading}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand px-4 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(200,16,46,0.28)] transition-all duration-200 hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-50"
              >
                <PlusIcon />
                고객 추가
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="animate-fade-up-delay-1 flex gap-2 overflow-x-auto pb-1">
        {(["전체", ...CUSTOMER_STATUSES] as const).map((status) => {
          const active = statusFilter === status;
          return (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={[
                "inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-semibold transition-all duration-200",
                active
                  ? "border-brand bg-brand text-white shadow-[0_8px_18px_rgba(200,16,46,0.25)]"
                  : "border-line bg-surface text-ink-muted hover:border-brand/25 hover:text-ink",
              ].join(" ")}
            >
              {status}
              <span
                className={[
                  "rounded-full px-1.5 py-0.5 text-[11px] font-bold",
                  active ? "bg-white/20 text-white" : "bg-canvas text-ink-subtle",
                ].join(" ")}
              >
                {statusCounts[status] ?? 0}
              </span>
            </button>
          );
        })}
      </section>

      <section className="animate-fade-up-delay-2 grid gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(340px,0.95fr)]">
        <div className="space-y-4">
          <div className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4 shadow-[var(--shadow-sm)] sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div>
              <h3 className="text-base font-bold text-ink">고객 목록</h3>
              <p className="mt-0.5 text-xs text-ink-muted">
                {filtered.length}명 표시 · 카드에서 선택하면 상세가 열립니다
              </p>
            </div>
            <label className="relative block w-full sm:w-[300px]">
              <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-subtle">
                <SearchIcon />
              </span>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="이름, 연락처, MP, 소개자, 상품 검색"
                className="h-10 w-full rounded-xl border border-line bg-canvas/70 pr-3 pl-9 text-sm text-ink outline-none transition-[border-color,box-shadow,background] placeholder:text-ink-subtle focus:border-brand/40 focus:bg-surface focus:shadow-[0_0_0_3px_var(--ring)]"
              />
            </label>
          </div>

          {loading ? (
            <div className="rounded-2xl border border-line bg-surface px-6 py-16 text-center text-sm text-ink-muted">
              고객 데이터를 불러오는 중입니다...
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-line bg-surface px-6 py-16 text-center text-sm text-ink-muted">
              {customers.length === 0
                ? "등록된 고객이 없습니다. 고객 추가로 첫 고객을 등록하세요."
                : "검색 조건에 맞는 고객이 없습니다."}
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {filtered.map((customer) => {
                const active = selected?.id === customer.id;
                return (
                  <button
                    key={customer.id}
                    type="button"
                    onClick={() => openDetail(customer)}
                    className={[
                      "group rounded-2xl border p-4 text-left transition-all duration-200",
                      active
                        ? "border-brand/35 bg-brand-soft shadow-[0_12px_28px_rgba(200,16,46,0.12)] ring-1 ring-brand/15"
                        : "border-line bg-surface shadow-[var(--shadow-sm)] hover:-translate-y-0.5 hover:border-brand/20 hover:shadow-[var(--shadow-md)]",
                    ].join(" ")}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className={[
                            "flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-sm font-bold text-white",
                            active
                              ? "bg-brand"
                              : "bg-[linear-gradient(145deg,#1a1d23_0%,#3a404c_100%)]",
                          ].join(" ")}
                        >
                          {customer.name.slice(0, 1)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-[15px] font-bold text-ink">
                            {customer.name}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-ink-muted">
                            {customer.company} · {customer.phone}
                          </p>
                        </div>
                      </div>
                      <StatusBadge status={customer.status} />
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-2">
                      <div className="rounded-xl bg-canvas/80 px-3 py-2">
                        <p className="text-[10px] font-medium text-ink-subtle">담당 MP</p>
                        <p className="mt-0.5 truncate text-xs font-semibold text-ink">
                          {customer.assignedMp}
                        </p>
                      </div>
                      <div className="rounded-xl bg-canvas/80 px-3 py-2">
                        <p className="text-[10px] font-medium text-ink-subtle">월납보험료</p>
                        <p className="mt-0.5 truncate text-xs font-semibold text-ink">
                          {formatPremium(customer.monthlyPremium)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2">
                      <div className="flex min-w-0 flex-wrap gap-1.5">
                        <GradeBadge grade={customer.grade} />
                        <ContractBadge status={customer.contractStatus} />
                      </div>
                      <p className="shrink-0 text-[11px] text-ink-subtle">
                        다음 {formatDate(customer.nextConsultationDate)}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <aside
          className={[
            "fixed inset-y-0 right-0 z-40 flex w-full max-w-[420px] flex-col overflow-y-auto border-l border-line bg-surface shadow-[-16px_0_48px_rgba(21,23,28,0.14)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
            detailOpen ? "translate-x-0" : "translate-x-full",
            "xl:static xl:z-auto xl:max-w-none xl:translate-x-0 xl:overflow-visible xl:rounded-2xl xl:border xl:shadow-[var(--shadow-sm)]",
          ].join(" ")}
        >
          {selected ? (
            <>
              <div className="relative overflow-hidden border-b border-line bg-[linear-gradient(160deg,#1a1216_0%,#2a151c_45%,#C8102E_160%)] px-5 py-5 text-white">
                <div className="pointer-events-none absolute -top-10 -right-8 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
                <div className="relative flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium tracking-wide text-white/55">
                      {selected.id.slice(0, 8).toUpperCase()}
                    </p>
                    <h3 className="mt-1 truncate text-2xl font-bold tracking-tight">
                      {selected.name}
                    </h3>
                    <p className="mt-1 text-sm text-white/70">
                      {selected.company} · {selected.jobTitle}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      <StatusBadge status={selected.status} />
                      <GradeBadge grade={selected.grade} />
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label="상세 닫기"
                    onClick={() => setDetailOpen(false)}
                    className="rounded-xl p-2 text-white/70 transition-colors hover:bg-white/10 hover:text-white xl:hidden"
                  >
                    <CloseIcon />
                  </button>
                </div>
              </div>

              <div className="space-y-5 p-5">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={openEdit}
                    className="col-span-2 rounded-xl border border-line bg-canvas/60 px-3 py-2.5 text-xs font-semibold text-ink transition-all hover:border-brand/25 hover:bg-brand-soft hover:text-brand"
                  >
                    고객 정보 수정
                  </button>
                  {(
                    [
                      { id: "consult", label: "상담기록", icon: NoteIcon, tone: "brand" as const },
                      { id: "sms", label: "문자발송", icon: MessageIcon, tone: "neutral" as const },
                      { id: "schedule", label: "일정등록", icon: CalendarIcon, tone: "neutral" as const },
                      { id: "contract", label: "계약등록", icon: ContractIcon, tone: "neutral" as const },
                    ] as const
                  ).map((action) => {
                    const Icon = action.icon;
                    return (
                      <button
                        key={action.id}
                        type="button"
                        onClick={() => handleQuickAction(action.id, action.label)}
                        className={[
                          "flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all duration-200",
                          action.tone === "brand"
                            ? "border-brand/20 bg-brand text-white shadow-[0_8px_18px_rgba(200,16,46,0.22)] hover:bg-brand-dark"
                            : "border-line bg-canvas/60 text-ink hover:border-brand/25 hover:bg-brand-soft hover:text-brand",
                        ].join(" ")}
                      >
                        <Icon />
                        {action.label}
                      </button>
                    );
                  })}
                </div>

                <div>
                  <p className="mb-3 text-[11px] font-semibold tracking-[0.12em] text-ink-subtle uppercase">
                    핵심 정보
                  </p>
                  <dl className="overflow-hidden rounded-2xl border border-line">
                    {[
                      { label: "담당 MP", value: selected.assignedMp },
                      { label: "소개자", value: selected.referrer },
                      { label: "고객등급", value: selected.grade, badge: "grade" as const },
                      {
                        label: "계약 여부",
                        value: selected.contractStatus,
                        badge: "contract" as const,
                      },
                      {
                        label: "월납보험료",
                        value: formatPremium(selected.monthlyPremium),
                        accent: true,
                      },
                      {
                        label: "관심상품",
                        value:
                          selected.interestedProducts.length > 0
                            ? selected.interestedProducts.join(", ")
                            : "—",
                      },
                      {
                        label: "다음 상담일",
                        value: formatDate(selected.nextConsultationDate),
                        accent: true,
                      },
                    ].map((row, index) => (
                      <div
                        key={row.label}
                        className={[
                          "grid grid-cols-[110px_1fr] items-center gap-3 px-4 py-3 text-sm",
                          index % 2 === 0 ? "bg-canvas/40" : "bg-surface",
                        ].join(" ")}
                      >
                        <dt className="text-xs font-medium text-ink-subtle">
                          {row.label}
                        </dt>
                        <dd className="min-w-0 font-semibold text-ink">
                          {"badge" in row && row.badge === "grade" ? (
                            <GradeBadge grade={selected.grade} />
                          ) : "badge" in row && row.badge === "contract" ? (
                            <ContractBadge status={selected.contractStatus} />
                          ) : (
                            <span className={row.accent ? "text-brand" : undefined}>
                              {row.value}
                            </span>
                          )}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>

                <div>
                  <p className="mb-2 text-[11px] font-semibold tracking-[0.12em] text-ink-subtle uppercase">
                    최근 상담 메모
                  </p>
                  <div className="rounded-2xl border border-brand/15 bg-brand-soft/70 px-4 py-3.5">
                    <p className="text-sm leading-6 text-ink">
                      {selected.recentMemo}
                    </p>
                    <p className="mt-2 text-[11px] text-ink-subtle">
                      최근 상담 · {formatDate(selected.lastContact)} ·{" "}
                      {selected.assignedMp}
                    </p>
                  </div>
                </div>

                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <p className="text-sm font-bold text-ink">상담 이력</p>
                    <button
                      type="button"
                      onClick={openConsult}
                      className="text-xs font-semibold text-brand hover:underline"
                    >
                      + 기록 추가
                    </button>
                  </div>
                  {selected.consultations.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-line px-4 py-8 text-center text-sm text-ink-muted">
                      아직 상담 이력이 없습니다.
                    </p>
                  ) : (
                    <ol className="relative ml-2 border-l border-line">
                      {selected.consultations.map((item, index) => (
                        <li key={item.id} className="relative pb-4 pl-5 last:pb-0">
                          <span
                            className={[
                              "absolute top-1.5 left-[-5px] h-2.5 w-2.5 rounded-full ring-4 ring-surface",
                              index === 0 ? "bg-brand" : "bg-ink-subtle/70",
                            ].join(" ")}
                          />
                          <div className="rounded-xl border border-line px-3.5 py-3">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="rounded-full bg-brand-muted px-2 py-0.5 text-[10px] font-semibold text-brand">
                                {item.type}
                              </span>
                              <span className="text-[11px] text-ink-subtle">
                                {item.date}
                              </span>
                            </div>
                            <p className="mt-2 text-sm font-medium leading-5 text-ink">
                              {item.summary}
                            </p>
                            <p className="mt-1 text-xs text-ink-muted">
                              담당 · {item.mpName}
                            </p>
                            {item.nextAction ? (
                              <p className="mt-2 rounded-lg bg-amber-50 px-2.5 py-1.5 text-[11px] font-medium text-amber-700">
                                Next: {item.nextAction}
                              </p>
                            ) : null}
                          </div>
                        </li>
                      ))}
                    </ol>
                  )}
                </div>

                <div className="rounded-xl border border-line bg-canvas/50 px-3.5 py-3 text-xs text-ink-muted">
                  <p>
                    연락처 ·{" "}
                    <a
                      href={`tel:${selected.phone}`}
                      className="font-semibold text-ink hover:text-brand"
                    >
                      {selected.phone}
                    </a>
                  </p>
                  <p className="mt-1">지역 · {selected.region}</p>
                </div>

                <button
                  type="button"
                  onClick={() => void handleDeleteCustomer()}
                  disabled={saving}
                  className="w-full rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-semibold text-red-600 transition-colors hover:bg-red-100 disabled:opacity-60"
                >
                  고객 삭제
                </button>
              </div>
            </>
          ) : (
            <div className="flex h-64 items-center justify-center p-6 text-sm text-ink-muted">
              고객을 선택하면 상세 정보가 표시됩니다.
            </div>
          )}
        </aside>
      </section>

      {detailOpen ? (
        <button
          type="button"
          aria-label="상세 패널 닫기"
          className="animate-fade-in fixed inset-0 z-30 bg-ink/35 backdrop-blur-[1px] xl:hidden"
          onClick={() => setDetailOpen(false)}
        />
      ) : null}

      {addOpen ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
          <button
            type="button"
            aria-label="모달 닫기"
            className="animate-fade-in absolute inset-0 bg-ink/40 backdrop-blur-[2px]"
            onClick={() => setAddOpen(false)}
          />
          <div className="animate-fade-up relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border border-line bg-surface shadow-[var(--shadow-md)]">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div>
                <h3 className="text-lg font-bold text-ink">고객 추가</h3>
                <p className="mt-0.5 text-xs text-ink-muted">
                  Supabase customers 테이블에 바로 저장됩니다.
                </p>
              </div>
              <button
                type="button"
                aria-label="닫기"
                onClick={() => setAddOpen(false)}
                className="rounded-xl p-2 text-ink-muted transition-colors hover:bg-canvas hover:text-ink"
              >
                <CloseIcon />
              </button>
            </div>

            <form onSubmit={handleAddCustomer} className="space-y-4 p-5">
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-sm">
                  <span className="mb-1.5 block text-xs font-semibold text-ink-muted">이름 *</span>
                  <input required value={form.name} onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))} className={fieldClassName} placeholder="홍길동" />
                </label>
                <label className="block text-sm">
                  <span className="mb-1.5 block text-xs font-semibold text-ink-muted">연락처 *</span>
                  <input required value={form.phone} onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))} className={fieldClassName} placeholder="010-0000-0000" />
                </label>
                <label className="block text-sm">
                  <span className="mb-1.5 block text-xs font-semibold text-ink-muted">담당 MP</span>
                  <input value={form.assignedMp} onChange={(e) => setForm((prev) => ({ ...prev, assignedMp: e.target.value }))} className={fieldClassName} placeholder="이수진" />
                </label>
                <label className="block text-sm">
                  <span className="mb-1.5 block text-xs font-semibold text-ink-muted">소개자</span>
                  <input value={form.referrer} onChange={(e) => setForm((prev) => ({ ...prev, referrer: e.target.value }))} className={fieldClassName} placeholder="직접유입" />
                </label>
                <label className="block text-sm sm:col-span-2">
                  <span className="mb-1.5 block text-xs font-semibold text-ink-muted">상태</span>
                  <select value={form.status} onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value as CustomerStatus }))} className={fieldClassName}>
                    {CUSTOMER_STATUSES.map((status) => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </select>
                </label>
              </div>
              <label className="block text-sm">
                <span className="mb-1.5 block text-xs font-semibold text-ink-muted">최근 상담 메모</span>
                <textarea value={form.recentMemo} onChange={(e) => setForm((prev) => ({ ...prev, recentMemo: e.target.value }))} rows={3} className="w-full resize-none rounded-xl border border-line bg-canvas/50 px-3 py-2.5 text-sm outline-none focus:border-brand/40 focus:bg-surface focus:shadow-[0_0_0_3px_var(--ring)]" placeholder="상담 시 참고할 내용을 입력하세요" />
              </label>
              <div className="flex justify-end gap-2 pt-1">
                <button type="button" onClick={() => setAddOpen(false)} className="h-10 rounded-xl border border-line px-4 text-sm font-semibold text-ink-muted transition-colors hover:bg-canvas hover:text-ink">취소</button>
                <button type="submit" disabled={saving} className="h-10 rounded-xl bg-brand px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60">
                  {saving ? "등록 중..." : "등록하기"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {editOpen && editForm ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
          <button type="button" aria-label="모달 닫기" className="animate-fade-in absolute inset-0 bg-ink/40 backdrop-blur-[2px]" onClick={() => setEditOpen(false)} />
          <div className="animate-fade-up relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-line bg-surface shadow-[var(--shadow-md)]">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-surface px-5 py-4">
              <div>
                <h3 className="text-lg font-bold text-ink">고객 정보 수정</h3>
                <p className="mt-0.5 text-xs text-ink-muted">변경 내용은 Supabase에 즉시 반영됩니다.</p>
              </div>
              <button type="button" aria-label="닫기" onClick={() => setEditOpen(false)} className="rounded-xl p-2 text-ink-muted transition-colors hover:bg-canvas hover:text-ink">
                <CloseIcon />
              </button>
            </div>
            <form onSubmit={handleUpdateCustomer} className="space-y-4 p-5">
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-sm"><span className="mb-1.5 block text-xs font-semibold text-ink-muted">이름 *</span><input required value={editForm.name} onChange={(e) => setEditForm((prev) => prev && ({ ...prev, name: e.target.value }))} className={fieldClassName} /></label>
                <label className="block text-sm"><span className="mb-1.5 block text-xs font-semibold text-ink-muted">연락처 *</span><input required value={editForm.phone} onChange={(e) => setEditForm((prev) => prev && ({ ...prev, phone: e.target.value }))} className={fieldClassName} /></label>
                <label className="block text-sm"><span className="mb-1.5 block text-xs font-semibold text-ink-muted">회사</span><input value={editForm.company} onChange={(e) => setEditForm((prev) => prev && ({ ...prev, company: e.target.value }))} className={fieldClassName} /></label>
                <label className="block text-sm"><span className="mb-1.5 block text-xs font-semibold text-ink-muted">직함</span><input value={editForm.jobTitle} onChange={(e) => setEditForm((prev) => prev && ({ ...prev, jobTitle: e.target.value }))} className={fieldClassName} /></label>
                <label className="block text-sm"><span className="mb-1.5 block text-xs font-semibold text-ink-muted">담당 MP</span><input value={editForm.assignedMp} onChange={(e) => setEditForm((prev) => prev && ({ ...prev, assignedMp: e.target.value }))} className={fieldClassName} /></label>
                <label className="block text-sm"><span className="mb-1.5 block text-xs font-semibold text-ink-muted">소개자</span><input value={editForm.referrer} onChange={(e) => setEditForm((prev) => prev && ({ ...prev, referrer: e.target.value }))} className={fieldClassName} /></label>
                <label className="block text-sm"><span className="mb-1.5 block text-xs font-semibold text-ink-muted">고객등급</span><select value={editForm.grade} onChange={(e) => setEditForm((prev) => prev && ({ ...prev, grade: e.target.value as CustomerGrade }))} className={fieldClassName}>{CUSTOMER_GRADES.map((grade) => <option key={grade} value={grade}>{grade}</option>)}</select></label>
                <label className="block text-sm"><span className="mb-1.5 block text-xs font-semibold text-ink-muted">계약 여부</span><select value={editForm.contractStatus} onChange={(e) => setEditForm((prev) => prev && ({ ...prev, contractStatus: e.target.value as ContractStatus }))} className={fieldClassName}>{CONTRACT_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}</select></label>
                <label className="block text-sm"><span className="mb-1.5 block text-xs font-semibold text-ink-muted">상태</span><select value={editForm.status} onChange={(e) => setEditForm((prev) => prev && ({ ...prev, status: e.target.value as CustomerStatus }))} className={fieldClassName}>{CUSTOMER_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}</select></label>
                <label className="block text-sm"><span className="mb-1.5 block text-xs font-semibold text-ink-muted">월납보험료</span><input type="number" min={0} value={editForm.monthlyPremium} onChange={(e) => setEditForm((prev) => prev && ({ ...prev, monthlyPremium: e.target.value }))} className={fieldClassName} placeholder="0" /></label>
                <label className="block text-sm"><span className="mb-1.5 block text-xs font-semibold text-ink-muted">지역</span><input value={editForm.region} onChange={(e) => setEditForm((prev) => prev && ({ ...prev, region: e.target.value }))} className={fieldClassName} /></label>
                <label className="block text-sm"><span className="mb-1.5 block text-xs font-semibold text-ink-muted">다음 상담일</span><input type="date" value={editForm.nextConsultationDate} onChange={(e) => setEditForm((prev) => prev && ({ ...prev, nextConsultationDate: e.target.value }))} className={fieldClassName} /></label>
                <label className="block text-sm sm:col-span-2"><span className="mb-1.5 block text-xs font-semibold text-ink-muted">관심상품 (쉼표로 구분)</span><input value={editForm.interestedProducts} onChange={(e) => setEditForm((prev) => prev && ({ ...prev, interestedProducts: e.target.value }))} className={fieldClassName} placeholder="종신보험, 실손보험" /></label>
              </div>
              <label className="block text-sm">
                <span className="mb-1.5 block text-xs font-semibold text-ink-muted">최근 상담 메모</span>
                <textarea value={editForm.recentMemo} onChange={(e) => setEditForm((prev) => prev && ({ ...prev, recentMemo: e.target.value }))} rows={3} className="w-full resize-none rounded-xl border border-line bg-canvas/50 px-3 py-2.5 text-sm outline-none focus:border-brand/40 focus:bg-surface focus:shadow-[0_0_0_3px_var(--ring)]" />
              </label>
              <div className="flex justify-end gap-2 pt-1">
                <button type="button" onClick={() => setEditOpen(false)} className="h-10 rounded-xl border border-line px-4 text-sm font-semibold text-ink-muted transition-colors hover:bg-canvas hover:text-ink">취소</button>
                <button type="submit" disabled={saving} className="h-10 rounded-xl bg-brand px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-dark disabled:opacity-60">{saving ? "저장 중..." : "저장하기"}</button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {consultOpen ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
          <button type="button" aria-label="모달 닫기" className="animate-fade-in absolute inset-0 bg-ink/40 backdrop-blur-[2px]" onClick={() => setConsultOpen(false)} />
          <div className="animate-fade-up relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border border-line bg-surface shadow-[var(--shadow-md)]">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div>
                <h3 className="text-lg font-bold text-ink">상담 기록</h3>
                <p className="mt-0.5 text-xs text-ink-muted">
                  {selected?.name} 고객의 상담 이력을 Supabase에 저장합니다.
                </p>
              </div>
              <button type="button" aria-label="닫기" onClick={() => setConsultOpen(false)} className="rounded-xl p-2 text-ink-muted transition-colors hover:bg-canvas hover:text-ink">
                <CloseIcon />
              </button>
            </div>
            <form onSubmit={handleAddConsultation} className="space-y-4 p-5">
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-sm">
                  <span className="mb-1.5 block text-xs font-semibold text-ink-muted">상담 유형</span>
                  <select value={consultForm.type} onChange={(e) => setConsultForm((prev) => ({ ...prev, type: e.target.value as ConsultationType }))} className={fieldClassName}>
                    {CONSULTATION_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
                  </select>
                </label>
                <label className="block text-sm">
                  <span className="mb-1.5 block text-xs font-semibold text-ink-muted">담당 MP</span>
                  <input value={consultForm.mpName} onChange={(e) => setConsultForm((prev) => ({ ...prev, mpName: e.target.value }))} className={fieldClassName} />
                </label>
              </div>
              <label className="block text-sm">
                <span className="mb-1.5 block text-xs font-semibold text-ink-muted">상담 내용 *</span>
                <textarea required value={consultForm.summary} onChange={(e) => setConsultForm((prev) => ({ ...prev, summary: e.target.value }))} rows={4} className="w-full resize-none rounded-xl border border-line bg-canvas/50 px-3 py-2.5 text-sm outline-none focus:border-brand/40 focus:bg-surface focus:shadow-[0_0_0_3px_var(--ring)]" placeholder="상담 내용을 입력하세요" />
              </label>
              <label className="block text-sm">
                <span className="mb-1.5 block text-xs font-semibold text-ink-muted">다음 액션</span>
                <input value={consultForm.nextAction} onChange={(e) => setConsultForm((prev) => ({ ...prev, nextAction: e.target.value }))} className={fieldClassName} placeholder="제안서 발송, 재연락 등" />
              </label>
              <div className="flex justify-end gap-2 pt-1">
                <button type="button" onClick={() => setConsultOpen(false)} className="h-10 rounded-xl border border-line px-4 text-sm font-semibold text-ink-muted transition-colors hover:bg-canvas hover:text-ink">취소</button>
                <button type="submit" disabled={saving} className="h-10 rounded-xl bg-brand px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-dark disabled:opacity-60">{saving ? "저장 중..." : "상담 저장"}</button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {toast ? (
        <div className="animate-fade-up fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 rounded-xl bg-ink px-4 py-2.5 text-sm font-medium text-white shadow-[var(--shadow-md)]">
          {toast}
        </div>
      ) : null}
    </div>
  );
}
