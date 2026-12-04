import {
  formatPercent,
  formatWon,
  type BranchDailyOverview,
} from "@/lib/ai-branch-manager";

const METRICS: Array<{
  key: keyof BranchDailyOverview;
  label: string;
  format: "count" | "won" | "percent";
}> = [
  { key: "totalMpCount", label: "전체 MP", format: "count" },
  { key: "activeMpCount", label: "활동 MP", format: "count" },
  { key: "todayContracts", label: "오늘 계약", format: "count" },
  { key: "monthIntegratedPerformance", label: "이번 달 통합성적", format: "won" },
  { key: "monthAchievementRate", label: "월 목표 달성률", format: "percent" },
  { key: "mdrtProgressRate", label: "MDRT 진행률", format: "percent" },
  {
    key: "apcCurrentPeriodProgressRate",
    label: "APC 현재 Period 진행률",
    format: "percent",
  },
  {
    key: "yearTargetAchievedPeriods",
    label: "연도대상 달성 Period 수",
    format: "count",
  },
];

function formatMetric(
  overview: BranchDailyOverview,
  key: keyof BranchDailyOverview,
  format: "count" | "won" | "percent",
) {
  const value = overview[key];
  if (typeof value === "string") return value;
  if (format === "won") return formatWon(value);
  if (format === "percent") return formatPercent(value);
  return value.toLocaleString("ko-KR");
}

export function BranchOverview({ overview }: { overview: BranchDailyOverview }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {METRICS.map((metric) => (
        <article
          key={metric.key}
          className="rounded-2xl border border-line bg-surface p-4 shadow-[var(--shadow-sm)]"
        >
          <p className="text-xs font-medium text-ink-muted">{metric.label}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-ink">
            {formatMetric(overview, metric.key, metric.format)}
          </p>
          {metric.key === "monthAchievementRate" ? (
            <p className="mt-1 text-[11px] text-ink-subtle">
              목표 {formatWon(overview.monthTarget)}
            </p>
          ) : null}
        </article>
      ))}
    </div>
  );
}
