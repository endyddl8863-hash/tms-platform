"use client";

import { useEffect, useMemo, useState } from "react";
import {
  buildAiAssistantPayload,
  type AiAnalysisResult,
  type AiAssistantPayload,
} from "@/lib/ai-assistant";
import {
  formatDate,
  formatPremium,
  listCustomers,
  type Customer,
} from "@/lib/customers";
import { createClient } from "@/lib/supabase/client";
import { hasSupabasePublicEnv } from "@/lib/supabase/env";

function SectionCard({
  eyebrow,
  title,
  children,
  className = "",
  action,
}: {
  eyebrow: string;
  title: string;
  children: React.ReactNode;
  className?: string;
  action?: React.ReactNode;
}) {
  return (
    <section
      className={`rounded-2xl border border-line bg-surface p-5 shadow-[var(--shadow-sm)] ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.12em] text-brand uppercase">
            {eyebrow}
          </p>
          <h3 className="mt-1 text-base font-bold text-ink">{title}</h3>
        </div>
        {action}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function formatProbability(value: number) {
  return `${Math.round(value * 100)}%`;
}

function formatObjection(
  item: string | { objection: string; reply: string },
) {
  if (typeof item === "string") {
    return { objection: item, reply: "" };
  }
  return item;
}

export function AiAssistantPage() {
  const configured = hasSupabasePublicEnv();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [selectedId, setSelectedId] = useState<string>("");
  const [loading, setLoading] = useState(configured);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(
    configured
      ? null
      : "Supabase 환경 변수가 설정되지 않았습니다. .env.local을 확인하세요.",
  );
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<AiAnalysisResult | null>(null);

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
        setSelectedId((current) => current || data[0]?.id || "");
      } catch (err) {
        if (cancelled) return;
        setError(
          err instanceof Error
            ? err.message
            : "고객 목록을 불러오지 못했습니다.",
        );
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

  function handleSelectCustomer(nextId: string) {
    setSelectedId(nextId);
    setAnalysis(null);
    setAnalysisError(null);
  }

  const selected = useMemo(
    () => customers.find((customer) => customer.id === selectedId) ?? null,
    [customers, selectedId],
  );

  const payload: AiAssistantPayload | null = useMemo(
    () => (selected ? buildAiAssistantPayload(selected) : null),
    [selected],
  );

  async function handleAnalyze() {
    if (!payload || analyzing) return;

    setAnalyzing(true);
    setAnalysisError(null);

    try {
      const response = await fetch("/api/ai-assistant/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ payload }),
      });

      const data = (await response.json()) as {
        result?: AiAnalysisResult;
        error?: string;
      };

      if (!response.ok || !data.result) {
        throw new Error(data.error || "AI 분석에 실패했습니다.");
      }

      setAnalysis(data.result);
    } catch (err) {
      setAnalysis(null);
      setAnalysisError(
        err instanceof Error ? err.message : "AI 분석 중 오류가 발생했습니다.",
      );
    } finally {
      setAnalyzing(false);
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
                AI Insurance Assistant
              </p>
              <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-ink sm:text-[28px]">
                🤖 AI 보험비서
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-muted">
                Supabase 고객 데이터를 OpenAI GPT-5 계열 모델에 전달해 상담 전략,
                멘트, 추천상품을 생성합니다.
              </p>
            </div>
            <div className="flex w-full max-w-xl flex-col gap-3 sm:flex-row sm:items-end">
              <label className="block min-w-0 flex-1 text-xs font-semibold text-ink-muted">
                고객 선택
                <select
                  value={selectedId}
                  onChange={(e) => handleSelectCustomer(e.target.value)}
                  disabled={loading || customers.length === 0}
                  className="mt-1.5 h-11 w-full rounded-xl border border-line bg-canvas/70 px-3 text-sm font-semibold text-ink outline-none transition-[border-color,box-shadow,background] focus:border-brand/40 focus:bg-surface focus:shadow-[0_0_0_3px_var(--ring)] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {customers.length === 0 ? (
                    <option value="">
                      {loading ? "고객 불러오는 중..." : "등록된 고객 없음"}
                    </option>
                  ) : (
                    customers.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name} · {item.company} · {item.assignedMp}
                      </option>
                    ))
                  )}
                </select>
              </label>
              <button
                type="button"
                onClick={() => void handleAnalyze()}
                disabled={!payload || analyzing || loading}
                className="inline-flex h-11 shrink-0 items-center justify-center rounded-xl bg-brand px-5 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(200,16,46,0.28)] transition-all hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-50"
              >
                {analyzing ? "AI 분석 중..." : "AI 상담 분석"}
              </button>
            </div>
          </div>
        </div>
      </section>

      {analysisError ? (
        <div className="animate-fade-up rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {analysisError}
        </div>
      ) : null}

      <section className="animate-fade-up-delay-1 grid gap-5 xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
        <div className="space-y-4">
          {loading ? (
            <div className="rounded-2xl border border-line bg-surface px-6 py-16 text-center text-sm text-ink-muted">
              Supabase에서 고객 데이터를 불러오는 중입니다...
            </div>
          ) : !selected ? (
            <div className="rounded-2xl border border-dashed border-line bg-surface px-6 py-16 text-center text-sm text-ink-muted">
              고객관리에서 고객을 등록한 뒤 다시 확인하세요.
            </div>
          ) : (
            <>
              <SectionCard eyebrow="Customer" title="고객정보">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand text-lg font-bold text-white">
                    {selected.name.slice(0, 1)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-xl font-bold text-ink">{selected.name}</h4>
                      <span className="rounded-full bg-brand-muted px-2.5 py-1 text-[11px] font-semibold text-brand">
                        {selected.status}
                      </span>
                      <span className="rounded-full bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-700">
                        {selected.grade}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-ink-muted">
                      {selected.company} · {selected.jobTitle} · {selected.region}
                    </p>
                  </div>
                </div>

                <dl className="mt-5 grid gap-3 sm:grid-cols-2">
                  {[
                    { label: "담당 MP", value: selected.assignedMp },
                    {
                      label: "계약예정일",
                      value: formatDate(selected.nextConsultationDate),
                    },
                    {
                      label: "최근 상담일",
                      value: formatDate(selected.lastContact),
                    },
                    {
                      label: "월납보험료",
                      value: formatPremium(selected.monthlyPremium),
                    },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="rounded-xl border border-line bg-canvas/50 px-3 py-3"
                    >
                      <dt className="text-[11px] font-medium text-ink-subtle">
                        {item.label}
                      </dt>
                      <dd className="mt-1 text-sm font-semibold text-ink">
                        {item.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </SectionCard>

              <SectionCard eyebrow="Memo" title="메모">
                <div className="rounded-xl border border-brand/15 bg-brand-soft/70 px-4 py-3.5">
                  <p className="text-sm leading-6 text-ink">{selected.recentMemo}</p>
                </div>
              </SectionCard>

              <SectionCard
                eyebrow="Consultations"
                title="상담이력"
                action={
                  <span className="text-xs font-semibold text-ink-subtle">
                    {selected.consultations.length}건
                  </span>
                }
              >
                {selected.consultations.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-line px-4 py-8 text-center text-sm text-ink-muted">
                    상담 이력이 없습니다.
                  </p>
                ) : (
                  <ol className="relative ml-2 border-l border-line">
                    {selected.consultations.slice(0, 5).map((item, index) => (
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
                        </div>
                      </li>
                    ))}
                  </ol>
                )}
              </SectionCard>
            </>
          )}
        </div>

        <div className="space-y-4">
          {!analysis && !analyzing ? (
            <div className="rounded-2xl border border-dashed border-line bg-surface px-6 py-16 text-center">
              <p className="text-sm font-semibold text-ink">AI 분석 결과가 여기에 표시됩니다</p>
              <p className="mt-2 text-sm text-ink-muted">
                고객을 선택한 뒤 <span className="font-semibold text-brand">AI 상담 분석</span>을
                눌러주세요.
              </p>
            </div>
          ) : null}

          {analyzing ? (
            <div className="rounded-2xl border border-line bg-surface px-6 py-16 text-center text-sm text-ink-muted">
              OpenAI가 고객 데이터를 분석하고 있습니다...
            </div>
          ) : null}

          {analysis ? (
            <>
              <SectionCard eyebrow="AI Analysis" title="고객요약 / 성향">
                <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
                  <div className="rounded-xl border border-line bg-canvas/40 px-4 py-3.5">
                    <p className="text-[11px] font-semibold text-ink-subtle">고객요약</p>
                    <p className="mt-2 text-sm leading-6 text-ink">
                      {analysis.customerSummary}
                    </p>
                  </div>
                  <div className="rounded-xl border border-brand/20 bg-brand-soft px-4 py-3.5 text-center">
                    <p className="text-[11px] font-semibold text-brand">계약 가능성</p>
                    <p className="mt-2 text-3xl font-bold text-brand">
                      {formatProbability(analysis.contractProbability)}
                    </p>
                  </div>
                </div>
                <div className="mt-3 rounded-xl border border-line px-4 py-3.5">
                  <p className="text-[11px] font-semibold text-ink-subtle">성향</p>
                  <p className="mt-2 text-sm leading-6 text-ink">{analysis.personality}</p>
                </div>
              </SectionCard>

              <SectionCard eyebrow="Strategy" title="상담 전략">
                <p className="text-sm leading-6 text-ink">{analysis.consultationStrategy}</p>
              </SectionCard>

              <SectionCard eyebrow="Products" title="추천상품">
                {analysis.recommendedProducts.length === 0 ? (
                  <p className="text-sm text-ink-muted">추천 상품이 없습니다.</p>
                ) : (
                  <ul className="space-y-2">
                    {analysis.recommendedProducts.map((product) => (
                      <li
                        key={product}
                        className="rounded-xl border border-line bg-canvas/40 px-4 py-3 text-sm font-medium text-ink"
                      >
                        {product}
                      </li>
                    ))}
                  </ul>
                )}
              </SectionCard>

              <div className="grid gap-4 lg:grid-cols-2">
                <SectionCard eyebrow="Opening" title="오프닝 멘트">
                  <p className="text-sm leading-6 text-ink">{analysis.openingScript}</p>
                </SectionCard>
                <SectionCard eyebrow="Closing" title="클로징 멘트">
                  <p className="text-sm leading-6 text-ink">{analysis.closingScript}</p>
                </SectionCard>
              </div>

              <SectionCard eyebrow="Objections" title="예상반론">
                {analysis.objections.length === 0 ? (
                  <p className="text-sm text-ink-muted">예상 반론이 없습니다.</p>
                ) : (
                  <div className="space-y-3">
                    {analysis.objections.map((item, index) => {
                      const objection = formatObjection(item);
                      return (
                        <article
                          key={`${objection.objection}-${index}`}
                          className="rounded-xl border border-line px-4 py-3.5"
                        >
                          <p className="text-xs font-semibold text-amber-700">
                            Q. {objection.objection}
                          </p>
                          {objection.reply ? (
                            <p className="mt-2 text-sm leading-6 text-ink-muted">
                              A. {objection.reply}
                            </p>
                          ) : null}
                        </article>
                      );
                    })}
                  </div>
                )}
              </SectionCard>

              <div className="grid gap-4 lg:grid-cols-2">
                <SectionCard eyebrow="Caution" title="주의사항">
                  {analysis.precautions.length === 0 ? (
                    <p className="text-sm text-ink-muted">주의사항이 없습니다.</p>
                  ) : (
                    <ul className="space-y-2">
                      {analysis.precautions.map((item) => (
                        <li
                          key={item}
                          className="rounded-xl border border-brand/15 bg-brand-soft/50 px-3 py-3 text-sm leading-6 text-ink"
                        >
                          {item}
                        </li>
                      ))}
                    </ul>
                  )}
                </SectionCard>

                <SectionCard eyebrow="Next Actions" title="다음 행동">
                  {analysis.nextActions.length === 0 ? (
                    <p className="text-sm text-ink-muted">다음 행동이 없습니다.</p>
                  ) : (
                    <ol className="space-y-2">
                      {analysis.nextActions.map((item, index) => (
                        <li
                          key={item}
                          className="flex gap-3 rounded-xl border border-line px-3 py-3 text-sm leading-6 text-ink"
                        >
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand text-[11px] font-bold text-white">
                            {index + 1}
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ol>
                  )}
                </SectionCard>
              </div>
            </>
          ) : null}
        </div>
      </section>
    </div>
  );
}
