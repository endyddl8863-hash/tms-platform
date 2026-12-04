"use client";

import { useMemo, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import {
  MANAGEMENT_FILTER_META,
  MANAGER_ACTION_BUTTONS,
  MANAGER_ACTION_RECORD_PREFIX,
  PACE_OUTLOOK_META,
  YEAR_EVENT_PARTICIPATE_PERIODS,
  type ManagerActionKind,
  type MpDailyAction,
  type MpManagementFilter,
} from "@/lib/ai-branch-manager/types";
import {
  formatDateDot,
  formatPercent,
  formatWon,
} from "@/lib/ai-branch-manager/format";
import { recordDailyManagerAction } from "@/lib/ai-branch-manager/repository";
import { createClient } from "@/lib/supabase/client";
import { hasSupabasePublicEnv } from "@/lib/supabase/env";
import {
  RiskBadge,
  SectionCard,
} from "@/components/ai-branch-manager/section-card";
import { ApcPeriodDots } from "@/components/ai-branch-manager/apc-period-dots";

const FILTERS: MpManagementFilter[] = [
  "all",
  "risk",
  "focus",
  "achievable",
  "normal",
];

function matchesFilter(mp: MpDailyAction, filter: MpManagementFilter) {
  if (filter === "all") return true;
  return mp.managementCategory === filter;
}

function formatRecordTime(date = new Date()) {
  return date.toLocaleTimeString("ko-KR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

function applyLocalRecord(
  mp: MpDailyAction,
  kind: ManagerActionKind,
  recordLabel: string,
): MpDailyAction {
  let scheduled = mp.scheduledConsultations;
  let pending = mp.pendingCustomers;
  let recontact = mp.recontactCustomers;
  let activity = mp.recent7DayActivityCount;
  let dailyStatus = mp.dailyStatus;

  switch (kind) {
    case "consult_done":
      activity += 1;
      scheduled = Math.max(0, scheduled - 1);
      dailyStatus = "in_progress";
      break;
    case "ta_done":
      activity += 1;
      dailyStatus = "in_progress";
      break;
    case "referral_request":
      dailyStatus = "in_progress";
      break;
    case "contract_progress":
      activity += 1;
      pending = Math.max(0, pending - 1);
      dailyStatus = "in_progress";
      break;
    case "recontact":
      activity += 1;
      recontact = Math.max(0, recontact - 1);
      dailyStatus = "in_progress";
      break;
    case "hold":
      dailyStatus = "open";
      break;
  }

  return {
    ...mp,
    scheduledConsultations: scheduled,
    pendingCustomers: pending,
    recontactCustomers: recontact,
    recent7DayActivityCount: activity,
    dailyStatus,
    recordedActions: [...(mp.recordedActions ?? []), recordLabel],
  };
}

function MpDetailPanel({
  mp,
  asOfDate,
  dataSource,
  onClose,
  onUpdated,
}: {
  mp: MpDailyAction;
  asOfDate: string;
  dataSource: "supabase" | "mock";
  onClose: () => void;
  onUpdated: (next: MpDailyAction) => void;
}) {
  const pace = PACE_OUTLOOK_META[mp.mdrt.paceOutlook] ?? PACE_OUTLOOK_META.at_risk;
  const periodsToParticipate = Math.max(
    0,
    YEAR_EVENT_PARTICIPATE_PERIODS - (mp.apc.achievedPeriodsThisYear ?? 0),
  );
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const handleRecord = (kind: ManagerActionKind, label: string) => {
    setError(null);
    setInfo(null);
    const recordLabel = `${MANAGER_ACTION_RECORD_PREFIX}${label} · ${formatRecordTime()}`;
    const optimistic = applyLocalRecord(mp, kind, recordLabel);
    onUpdated(optimistic);

    startTransition(async () => {
      if (dataSource !== "supabase" || !hasSupabasePublicEnv()) {
        setInfo("MOCK 모드 — 화면에만 반영되었습니다.");
        return;
      }

      try {
        const client = createClient();
        const saved = await recordDailyManagerAction(client, {
          mpId: mp.id,
          date: asOfDate,
          recordLabel,
          managerName: mp.managerName,
          kind,
          snapshot: {
            scheduledConsultations: mp.scheduledConsultations,
            pendingCustomers: mp.pendingCustomers,
            recontactCustomers: mp.recontactCustomers,
            activityCount: mp.recent7DayActivityCount,
            priorityAction: mp.todayPriorityAction,
            // Only manager-logged lines belong in DB today_actions for new rows.
            // Existing rows keep their full today_actions from the select path.
            existingTodayActions: mp.recordedActions ?? [],
          },
        });

        onUpdated({
          ...optimistic,
          scheduledConsultations: saved.scheduledConsultations,
          pendingCustomers: saved.pendingCustomers,
          recontactCustomers: saved.recontactCustomers,
          recent7DayActivityCount: saved.activityCount,
          dailyStatus: saved.status,
          recordedActions: (saved.todayActions ?? []).filter((item) =>
            item.startsWith(MANAGER_ACTION_RECORD_PREFIX),
          ),
        });
        setInfo("행동 기록이 저장되었습니다.");
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "행동 기록 저장에 실패했습니다.",
        );
      }
    });
  };

  // Portal to body: parent `animate-fade-up*` keeps `transform`, which would
  // make `position:fixed` relative to that tall ancestor and push the panel
  // below the viewport (backdrop visible, panel not).
  // Panel only opens after a client click, so document.body is always available.
  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-ink/40 p-3 sm:items-center sm:p-4"
      onClick={onClose}
      onKeyDown={(event) => {
        if (event.key === "Escape") onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="mp-detail-title"
        className="relative z-[101] max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-2xl border border-line bg-surface p-4 shadow-[var(--shadow-md)] sm:rounded-2xl sm:p-5"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-wide text-brand uppercase">
              오늘 행동관리
            </p>
            <h4
              id="mp-detail-title"
              className="mt-1 truncate text-lg font-bold text-ink"
            >
              {mp.name}
            </h4>
            <p className="mt-0.5 text-xs text-ink-muted">
              {mp.teamName} · {mp.branchName} · 관리자 {mp.managerName}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-full border border-line px-3 py-1 text-xs font-semibold text-ink-muted"
          >
            닫기
          </button>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <RiskBadge level={mp.riskLevel} />
          <span
            className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${MANAGEMENT_FILTER_META[mp.managementCategory].toneClass}`}
          >
            {MANAGEMENT_FILTER_META[mp.managementCategory].label}
          </span>
          <span className="rounded-full border border-line bg-canvas px-2.5 py-1 text-[11px] font-semibold text-ink-muted">
            {mp.dailyStatus === "done"
              ? "완료"
              : mp.dailyStatus === "in_progress"
                ? "진행중"
                : "미착수"}
          </span>
        </div>

        <dl className="mt-4 grid grid-cols-2 gap-2 text-sm sm:grid-cols-3">
          <div className="rounded-xl bg-canvas px-3 py-2">
            <dt className="text-[10px] text-ink-subtle">월 실적</dt>
            <dd className="font-semibold">{formatWon(mp.monthPerformance)}</dd>
          </div>
          <div className="rounded-xl bg-canvas px-3 py-2">
            <dt className="text-[10px] text-ink-subtle">월 목표</dt>
            <dd className="font-semibold">{formatWon(mp.monthTarget)}</dd>
          </div>
          <div className="rounded-xl bg-canvas px-3 py-2">
            <dt className="text-[10px] text-ink-subtle">달성률</dt>
            <dd className="font-semibold text-brand">
              {formatPercent(mp.monthAchievementRate)}
            </dd>
          </div>
          <div className="rounded-xl bg-canvas px-3 py-2">
            <dt className="text-[10px] text-ink-subtle">최근 활동량</dt>
            <dd className="font-semibold">{mp.recent7DayActivityCount}건</dd>
          </div>
          <div className="rounded-xl bg-canvas px-3 py-2">
            <dt className="text-[10px] text-ink-subtle">오늘 상담 수</dt>
            <dd className="font-semibold">{mp.scheduledConsultations}건</dd>
          </div>
          <div className="rounded-xl bg-canvas px-3 py-2">
            <dt className="text-[10px] text-ink-subtle">시책 잔여</dt>
            <dd className="font-semibold text-amber-700">
              {formatWon(mp.incentiveRemainingTotal ?? 0)}
            </dd>
          </div>
          <div className="rounded-xl bg-canvas px-3 py-2">
            <dt className="text-[10px] text-ink-subtle">MDRT 진행률</dt>
            <dd className="font-semibold">
              {formatPercent(mp.mdrt.achievementRate)}
            </dd>
          </div>
          <div className="rounded-xl bg-canvas px-3 py-2">
            <dt className="text-[10px] text-ink-subtle">APC 진행률</dt>
            <dd className="font-semibold">
              {formatPercent(mp.apc.achievementRate)}
            </dd>
          </div>
          <div className="rounded-xl bg-canvas px-3 py-2">
            <dt className="text-[10px] text-ink-subtle">재접촉 필요</dt>
            <dd className="font-semibold">{mp.recontactCustomers}명</dd>
          </div>
        </dl>

        <div className="mt-4 rounded-xl border border-brand/15 bg-brand-soft/60 px-3 py-3">
          <p className="text-[10px] font-semibold text-brand">오늘 우선 행동</p>
          <p className="mt-1 text-sm font-semibold text-ink">
            {mp.todayPriorityAction}
          </p>
          <ul className="mt-2 space-y-1">
            {(mp.todayActions ?? []).map((action) => (
              <li key={action} className="text-xs text-ink-muted">
                · {action}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-4 rounded-xl border border-line bg-canvas/50 px-3 py-3">
          <p className="text-[10px] font-semibold text-ink-subtle">
            AI가 추천하는 관리 포인트
          </p>
          <ul className="mt-2 space-y-1.5">
            {(mp.recommendedSteps ?? []).map((step) => (
              <li key={step} className="text-xs leading-5 text-ink">
                · {step}
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-ink">
            전달 멘트: &ldquo;{mp.managerOneLiner}&rdquo;
          </p>
        </div>

        <div className="mt-4 rounded-xl border border-line bg-surface px-3 py-3">
          <p className="text-xs font-bold text-ink">행동 기록</p>
          <p className="mt-1 text-[11px] text-ink-muted">
            지점장이 오늘 확인·지도한 행동을 바로 남깁니다.
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {MANAGER_ACTION_BUTTONS.map((btn) => (
              <button
                key={btn.kind}
                type="button"
                disabled={pending}
                onClick={() => handleRecord(btn.kind, btn.label)}
                className="rounded-xl border border-line bg-canvas px-2.5 py-2.5 text-xs font-semibold text-ink transition-colors hover:border-brand/30 hover:bg-brand-soft/50 disabled:opacity-60"
              >
                {btn.label}
              </button>
            ))}
          </div>
          {(mp.recordedActions ?? []).length > 0 ? (
            <ul className="mt-3 space-y-1 border-t border-line pt-3">
              {(mp.recordedActions ?? []).map((item) => (
                <li key={item} className="text-xs text-ink">
                  · {item.replace(MANAGER_ACTION_RECORD_PREFIX, "")}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-[11px] text-ink-subtle">
              아직 오늘 기록된 행동이 없습니다.
            </p>
          )}
          {info ? (
            <p className="mt-2 text-[11px] font-medium text-emerald-700">{info}</p>
          ) : null}
          {error ? (
            <p className="mt-2 text-[11px] font-medium text-red-600">{error}</p>
          ) : null}
        </div>

        <div className="mt-4 space-y-2">
          <p className="text-xs font-bold text-ink">보험사별 시책</p>
          {(mp.incentives ?? []).length === 0 ? (
            <p className="text-xs text-ink-muted">등록된 개인 시책 실적이 없습니다.</p>
          ) : (
            (mp.incentives ?? []).map((item) => (
              <div
                key={item.incentiveId}
                className="rounded-xl border border-line bg-canvas/50 px-3 py-2.5"
              >
                <p className="text-sm font-semibold text-ink">
                  {item.insurerName} · {item.campaignName}
                </p>
                <p className="mt-1 text-xs text-ink-muted">
                  현재 {formatWon(item.currentAmount)} · 다음 구간{" "}
                  {formatWon(item.nextTierThreshold)} · 잔여{" "}
                  <span className="font-semibold text-amber-700">
                    {formatWon(item.remainingToNextTier)}
                  </span>
                </p>
              </div>
            ))
          )}
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-line bg-canvas/40 p-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-ink">MDRT</p>
              <span
                className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${pace.toneClass}`}
              >
                {pace.label}
              </span>
            </div>
            <dl className="mt-2 space-y-1 text-[11px]">
              <div className="flex justify-between">
                <dt className="text-ink-subtle">연간 목표</dt>
                <dd className="font-semibold">{formatWon(mp.mdrt.annualTarget)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-subtle">현재 누적</dt>
                <dd className="font-semibold">
                  {formatWon(mp.mdrt.currentCumulative)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-subtle">달성률</dt>
                <dd className="font-semibold text-brand">
                  {formatPercent(mp.mdrt.achievementRate)}
                </dd>
              </div>
            </dl>
            <p className="mt-2 text-[11px] text-ink-muted">{mp.mdrt.nextAction}</p>
          </div>

          <div className="rounded-xl border border-line bg-canvas/40 p-3">
            <p className="text-xs font-bold text-ink">
              {mp.apc.summaryLabel ?? `APC ${mp.apc.achievedPeriodsThisYear}/6`}
            </p>
            <p className="mt-1 text-[11px] text-ink-muted">
              현재 Period {mp.apc.currentPeriodNumber} ·{" "}
              {formatPercent(mp.apc.achievementRate)}
            </p>
            <dl className="mt-2 space-y-1 text-[11px]">
              <div className="flex justify-between">
                <dt className="text-ink-subtle">Period 실적</dt>
                <dd className="font-semibold">
                  {formatWon(mp.apc.currentPerformance)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-subtle">남은 금액</dt>
                <dd className="font-semibold text-brand">
                  {formatWon(mp.apc.remainingAmount)}
                </dd>
              </div>
            </dl>
            <div className="mt-2">
              <ApcPeriodDots
                achieved={mp.apc.achievedPeriodsThisYear}
                max={mp.apc.maxPeriods}
              />
            </div>
            <p className="mt-2 text-[11px] font-semibold text-ink">
              {periodsToParticipate > 0
                ? `연도대상까지 ${periodsToParticipate}개 Period 남음`
                : "연도대상 참가 가능"}
            </p>
          </div>
        </div>

        <p className="mt-3 text-[10px] text-ink-subtle">
          기준일 {formatDateDot(asOfDate)}
        </p>
      </div>
    </div>,
    document.body,
  );
}

export function MpActionCards({
  items,
  asOfDate,
  dataSource,
  selectedId,
  onSelectId,
}: {
  items?: MpDailyAction[] | null;
  asOfDate: string;
  dataSource: "supabase" | "mock";
  selectedId: string | null;
  onSelectId: (id: string | null) => void;
}) {
  const [localItems, setLocalItems] = useState<MpDailyAction[] | null>(null);
  const [filter, setFilter] = useState<MpManagementFilter>("all");

  const safeItems = useMemo(
    () => localItems ?? items ?? [],
    [localItems, items],
  );

  const filtered = useMemo(
    () => safeItems.filter((mp) => matchesFilter(mp, filter)),
    [safeItems, filter],
  );

  const counts = useMemo(() => {
    const result: Record<MpManagementFilter, number> = {
      all: safeItems.length,
      risk: 0,
      focus: 0,
      achievable: 0,
      normal: 0,
    };
    for (const mp of safeItems) {
      result[mp.managementCategory] += 1;
    }
    return result;
  }, [safeItems]);

  const selected = safeItems.find((mp) => mp.id === selectedId) ?? null;

  const handleUpdated = (next: MpDailyAction) => {
    setLocalItems((prev) => {
      const base = prev ?? items ?? [];
      return base.map((mp) => (mp.id === next.id ? next : mp));
    });
  };

  return (
    <>
      <SectionCard eyebrow="MP Actions" title="직원별 오늘의 액션">
        <div className="mb-4 flex flex-wrap gap-2">
          {FILTERS.map((key) => {
            const meta = MANAGEMENT_FILTER_META[key];
            const active = filter === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={[
                  "rounded-full border px-3 py-1.5 text-[11px] font-semibold transition-colors",
                  active
                    ? "border-brand bg-brand text-white"
                    : `${meta.toneClass}`,
                ].join(" ")}
              >
                {meta.label}
                <span className="ml-1 opacity-80">({counts[key]})</span>
              </button>
            );
          })}
        </div>

        <div className="grid gap-3 lg:grid-cols-2">
          {filtered.map((mp) => {
            const pace =
              PACE_OUTLOOK_META[mp.mdrt?.paceOutlook] ??
              PACE_OUTLOOK_META.at_risk;
            const recordedCount = (mp.recordedActions ?? []).length;
            return (
              <button
                key={mp.id}
                type="button"
                onClick={() => onSelectId(mp.id)}
                className="rounded-2xl border border-line bg-canvas/30 p-4 text-left transition-all hover:border-brand/25 hover:bg-brand-soft/30"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="text-[15px] font-bold text-ink">{mp.name}</h4>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      {mp.teamName} · {mp.managerName}
                    </p>
                  </div>
                  <RiskBadge level={mp.riskLevel} />
                </div>

                <dl className="mt-4 grid grid-cols-2 gap-2 text-sm sm:grid-cols-3">
                  <div className="rounded-xl bg-surface px-3 py-2">
                    <dt className="text-[10px] text-ink-subtle">월 통합성적</dt>
                    <dd className="mt-0.5 font-semibold text-ink">
                      {formatWon(mp.monthPerformance)}
                    </dd>
                  </div>
                  <div className="rounded-xl bg-surface px-3 py-2">
                    <dt className="text-[10px] text-ink-subtle">월 목표</dt>
                    <dd className="mt-0.5 font-semibold text-ink">
                      {formatWon(mp.monthTarget)}
                    </dd>
                  </div>
                  <div className="rounded-xl bg-surface px-3 py-2">
                    <dt className="text-[10px] text-ink-subtle">월 달성률</dt>
                    <dd className="mt-0.5 font-semibold text-brand">
                      {formatPercent(mp.monthAchievementRate)}
                    </dd>
                  </div>
                  <div className="rounded-xl bg-surface px-3 py-2">
                    <dt className="text-[10px] text-ink-subtle">오늘 상담</dt>
                    <dd className="mt-0.5 font-semibold text-ink">
                      {mp.scheduledConsultations}건
                    </dd>
                  </div>
                  <div className="rounded-xl bg-surface px-3 py-2">
                    <dt className="text-[10px] text-ink-subtle">시책 잔여</dt>
                    <dd className="mt-0.5 font-semibold text-amber-700">
                      {formatWon(mp.incentiveRemainingTotal ?? 0)}
                    </dd>
                  </div>
                  <div className="rounded-xl bg-surface px-3 py-2">
                    <dt className="text-[10px] text-ink-subtle">APC</dt>
                    <dd className="mt-0.5 font-semibold text-ink">
                      {mp.apc.summaryLabel ??
                        `${mp.apc.achievedPeriodsThisYear}/6`}
                    </dd>
                  </div>
                </dl>

                <div className="mt-3 rounded-xl border border-brand/15 bg-brand-soft/60 px-3 py-2.5">
                  <p className="text-[10px] font-semibold tracking-wide text-brand uppercase">
                    AI 오늘의 우선 액션
                  </p>
                  <p className="mt-1 text-sm leading-5 text-ink">
                    {mp.todayPriorityAction}
                  </p>
                </div>

                <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-ink-muted">
                  <span
                    className={`rounded-full border px-2 py-0.5 font-semibold ${pace.toneClass}`}
                  >
                    MDRT {pace.label}
                  </span>
                  <span className="font-semibold text-brand">
                    {recordedCount > 0
                      ? `오늘 기록 ${recordedCount}건 · 상세 →`
                      : "상세 보기 →"}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {filtered.length === 0 ? (
          <p className="mt-3 text-sm text-ink-muted">해당 분류의 직원이 없습니다.</p>
        ) : null}
      </SectionCard>

      {selected ? (
        <MpDetailPanel
          mp={selected}
          asOfDate={asOfDate}
          dataSource={dataSource}
          onClose={() => onSelectId(null)}
          onUpdated={handleUpdated}
        />
      ) : null}
    </>
  );
}
