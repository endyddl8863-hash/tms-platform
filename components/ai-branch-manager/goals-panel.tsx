import {
  PACE_OUTLOOK_META,
  formatDateDot,
  formatPercent,
  formatWon,
  type IntegratedGoals,
} from "@/lib/ai-branch-manager";
import { SectionCard } from "@/components/ai-branch-manager/section-card";
import { ApcPeriodDots } from "@/components/ai-branch-manager/apc-period-dots";

export function GoalsPanel({
  goals,
}: {
  goals?: IntegratedGoals | null;
}) {
  if (!goals) {
    return (
      <SectionCard eyebrow="Goals" title="MDRT / APC / 연도대상 진행 현황">
        <p className="text-sm text-ink-muted">목표 데이터가 없습니다.</p>
      </SectionCard>
    );
  }

  const { mdrt, apc, yearTarget } = goals;
  const pace =
    PACE_OUTLOOK_META[mdrt.paceOutlook] ?? PACE_OUTLOOK_META.at_risk;

  return (
    <SectionCard eyebrow="Goals" title="MDRT / APC / 연도대상 진행 현황">
      <div className="grid gap-4 xl:grid-cols-3">
        <article className="rounded-2xl border border-line bg-canvas/40 p-4">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-sm font-bold text-ink">MDRT 연간 목표</h4>
            <span
              className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${pace.toneClass}`}
            >
              {pace.label}
            </span>
          </div>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between gap-2">
              <dt className="text-ink-muted">연간 목표</dt>
              <dd className="font-semibold">{formatWon(mdrt.annualTarget)}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-ink-muted">현재 누적</dt>
              <dd className="font-semibold">{formatWon(mdrt.currentPerformance)}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-ink-muted">달성률</dt>
              <dd className="font-semibold text-brand">
                {formatPercent(mdrt.achievementRate)}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-ink-muted">남은 금액</dt>
              <dd className="font-semibold">{formatWon(mdrt.remainingAmount)}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-ink-muted">예상 달성일</dt>
              <dd className="font-semibold">
                {formatDateDot(mdrt.projectedAchievementDate)}
              </dd>
            </div>
          </dl>
          <p className="mt-3 rounded-xl bg-brand-soft/70 px-3 py-2 text-xs leading-5 text-ink">
            현재 속도 기준: <strong>{pace.label}</strong>. 직원별 MDRT 다음
            행동은 위 액션 카드에서 확인하세요.
          </p>
        </article>

        <article className="rounded-2xl border border-line bg-canvas/40 p-4">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-sm font-bold text-ink">APC Period</h4>
            <span className="text-[10px] font-medium text-ink-subtle">
              {apc.periodLabel}
            </span>
          </div>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between gap-2">
              <dt className="text-ink-muted">1 Period 목표</dt>
              <dd className="font-semibold">{formatWon(apc.periodTarget)}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-ink-muted">현재 Period 실적</dt>
              <dd className="font-semibold">
                {formatWon(apc.currentPeriodPerformance)}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-ink-muted">남은 금액</dt>
              <dd className="font-semibold text-brand">
                {formatWon(apc.remainingAmount)}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-ink-muted">올해 달성 Period</dt>
              <dd className="font-semibold">
                {apc.achievedPeriodsThisYear}/{apc.maxPeriods}
              </dd>
            </div>
          </dl>
          <div className="mt-4">
            <ApcPeriodDots
              achieved={apc.achievedPeriodsThisYear}
              max={apc.maxPeriods}
            />
          </div>
          <p className="mt-3 text-xs font-semibold leading-5 text-ink">
            {apc.remainingMessage}
          </p>
        </article>

        <article className="rounded-2xl border border-line bg-canvas/40 p-4">
          <h4 className="text-sm font-bold text-ink">연도대상</h4>
          <p className="mt-3 text-3xl font-bold text-ink">
            {yearTarget.achievedPeriods}
            <span className="ml-1 text-sm font-semibold text-ink-muted">
              / {yearTarget.maxThreshold} Period
            </span>
          </p>
          <div className="mt-3">
            <ApcPeriodDots
              achieved={yearTarget.achievedPeriods}
              max={yearTarget.maxThreshold}
            />
          </div>
          <div className="mt-4 space-y-2">
            <div
              className={[
                "rounded-xl px-3 py-2.5 text-xs font-semibold leading-5",
                yearTarget.achievedPeriods >= yearTarget.participateThreshold
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-amber-50 text-amber-800",
              ].join(" ")}
            >
              {yearTarget.participateMessage}
            </div>
            <div
              className={[
                "rounded-xl px-3 py-2.5 text-xs font-semibold leading-5",
                yearTarget.achievedPeriods >= yearTarget.maxThreshold
                  ? "bg-brand-muted text-brand"
                  : "bg-surface text-ink-muted ring-1 ring-line",
              ].join(" ")}
            >
              {yearTarget.maxMessage}
            </div>
            <p className="text-[11px] text-ink-subtle">
              상태: {yearTarget.statusLabel} · 참가 기준{" "}
              {yearTarget.participateThreshold}개 / 최대{" "}
              {yearTarget.maxThreshold}개
            </p>
          </div>
        </article>
      </div>
    </SectionCard>
  );
}
