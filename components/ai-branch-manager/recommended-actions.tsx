import {
  RISK_LEVEL_META,
  type RecommendedActionItem,
} from "@/lib/ai-branch-manager";
import { SectionCard } from "@/components/ai-branch-manager/section-card";

export function RecommendedActions({
  items,
}: {
  items?: RecommendedActionItem[] | null;
}) {
  const safeItems = items ?? [];

  return (
    <SectionCard eyebrow="Today" title="오늘의 추천 액션">
      {safeItems.length === 0 ? (
        <p className="rounded-xl border border-line bg-canvas/40 px-4 py-3 text-sm text-ink-muted">
          오늘 표시할 추천 액션이 없습니다.
        </p>
      ) : (
        <ul className="space-y-2">
          {safeItems.map((item) => {
            const meta = RISK_LEVEL_META[item.priority] ?? RISK_LEVEL_META.normal;
            return (
              <li
                key={item.id}
                className="flex flex-col gap-2 rounded-xl border border-line bg-canvas/40 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-brand">{item.mpName}</p>
                  <p className="mt-1 text-sm leading-6 text-ink">{item.action}</p>
                </div>
                <span
                  className={`inline-flex shrink-0 items-center gap-1 self-start rounded-full border px-2.5 py-1 text-[11px] font-semibold sm:self-center ${meta.toneClass}`}
                >
                  <span aria-hidden>{meta.emoji}</span>
                  {meta.label}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </SectionCard>
  );
}
