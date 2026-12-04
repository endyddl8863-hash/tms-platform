import {
  CAMPAIGN_PRIORITY_META,
  formatPercent,
  formatWon,
  type InsurerCampaignPressure,
} from "@/lib/ai-branch-manager";
import { SectionCard } from "@/components/ai-branch-manager/section-card";

export function CampaignPressure({
  items,
}: {
  items?: InsurerCampaignPressure[] | null;
}) {
  const safeItems = (items ?? []).filter((item) => item.isActive !== false);

  return (
    <SectionCard
      eyebrow="Campaign"
      title="보험사별 시책 현황"
      action={
        <span className="text-[11px] font-medium text-ink-subtle">
          관리자 입력 데이터
        </span>
      }
    >
      <div className="grid gap-3 lg:grid-cols-3">
        {safeItems.map((item) => {
          const priority =
            CAMPAIGN_PRIORITY_META[item.aiPriority] ??
            CAMPAIGN_PRIORITY_META.monitor;
          const nextThreshold =
            item.nextTierThreshold ?? item.campaignTarget;
          const remainingNext =
            item.remainingToNextTier ?? item.remainingToTarget;
          const nextBonus =
            item.nextTierBonus ?? item.expectedExtraRevenueOnAchieve;
          const progress = Math.min(
            100,
            Math.round((item.achievementRate ?? 0) * 100),
          );

          return (
            <article
              key={item.id}
              className="rounded-2xl border border-line bg-canvas/40 p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="text-sm font-bold text-ink">{item.insurerName}</h4>
                  <p className="mt-0.5 text-[11px] text-ink-subtle">
                    {item.campaignName || item.campaignPeriod}
                  </p>
                  <p className="mt-0.5 text-[10px] text-ink-subtle">
                    {item.applyMonth ?? item.campaignPeriod}
                    {item.performanceBasis
                      ? ` · ${item.performanceBasis}`
                      : ""}
                  </p>
                </div>
                <span
                  className={`inline-flex shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${priority.toneClass}`}
                >
                  {priority.label}
                </span>
              </div>

              <dl className="mt-3 space-y-2 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-ink-muted">현재 실적</dt>
                  <dd className="font-semibold text-ink">
                    {formatWon(item.currentPerformance)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-ink-muted">다음 시책 구간</dt>
                  <dd className="font-semibold text-ink">
                    {formatWon(nextThreshold)}
                    <span className="ml-1 text-[10px] font-medium text-ink-subtle">
                      ({formatPercent(item.achievementRate)})
                    </span>
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-ink-muted">남은 금액</dt>
                  <dd className="font-semibold text-amber-700">
                    {formatWon(remainingNext)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-ink-muted">달성 시 추가 보상</dt>
                  <dd className="font-semibold text-brand">
                    +{formatWon(nextBonus)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-ink-muted">남은 기간</dt>
                  <dd className="font-semibold text-ink">{item.daysRemaining}일</dd>
                </div>
              </dl>

              <div className="mt-3 h-2 overflow-hidden rounded-full bg-line">
                <div
                  className="h-full rounded-full bg-brand"
                  style={{ width: `${progress}%` }}
                />
              </div>

              <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-xs font-semibold leading-5 text-amber-800">
                {item.callToAction ||
                  `${item.insurerName} 다음 구간까지 ${formatWon(remainingNext)} · ${formatWon(remainingNext)} 추가 시 예상 추가 보상 +${formatWon(nextBonus)}`}
              </p>
            </article>
          );
        })}
      </div>
    </SectionCard>
  );
}
