import type {
  BriefingInsurerItem,
  BriefingPersonItem,
  BranchAiBriefing,
} from "@/lib/ai-branch-manager";
import { SectionCard } from "@/components/ai-branch-manager/section-card";

type BriefingListKey =
  | "topPriorityStaff"
  | "lowActivityStaff"
  | "achievableStaff"
  | "atRiskStaff"
  | "closingCampaigns"
  | "focusInsurers"
  | "callTodayStaff";

const BRIEFING_SECTIONS: Array<{
  key: BriefingListKey;
  number: string;
  title: string;
  kind: "person" | "insurer";
}> = [
  {
    key: "topPriorityStaff",
    number: "①",
    title: "오늘 집중관리 필요",
    kind: "person",
  },
  {
    key: "lowActivityStaff",
    number: "②",
    title: "활동량 부족 직원",
    kind: "person",
  },
  {
    key: "achievableStaff",
    number: "③",
    title: "이번 주 목표 달성 가능",
    kind: "person",
  },
  {
    key: "atRiskStaff",
    number: "④",
    title: "MDRT·목표 위험 직원",
    kind: "person",
  },
  {
    key: "closingCampaigns",
    number: "⑤",
    title: "시책 마감 임박 보험사",
    kind: "insurer",
  },
  {
    key: "focusInsurers",
    number: "⑥",
    title: "오늘 집중해야 할 보험사",
    kind: "insurer",
  },
  {
    key: "callTodayStaff",
    number: "⑦",
    title: "오늘 지점장이 직접 연락하면 좋은 직원",
    kind: "person",
  },
];

function BriefingItemCard({
  name,
  reason,
  suggestedTalk,
  bullets,
  onClick,
}: {
  name: string;
  reason: string;
  suggestedTalk: string;
  bullets?: string[];
  onClick?: () => void;
}) {
  const className =
    "rounded-xl border border-line bg-canvas/50 px-3.5 py-3 text-left transition-colors";

  const body = (
    <>
      <p className="text-sm font-bold text-ink">{name}</p>
      <p className="mt-1.5 text-xs leading-5 text-ink-muted">
        <span className="font-semibold text-ink-subtle">왜: </span>
        {reason}
      </p>
      {bullets && bullets.length > 0 ? (
        <ul className="mt-2 space-y-1">
          {bullets.map((bullet) => (
            <li key={bullet} className="text-xs leading-5 text-ink">
              · {bullet}
            </li>
          ))}
        </ul>
      ) : null}
      <p className="mt-2 rounded-lg border border-brand/10 bg-brand-soft/70 px-2.5 py-2 text-xs leading-5 text-ink">
        <span className="font-semibold text-brand">멘트: </span>
        {suggestedTalk}
      </p>
      {onClick ? (
        <p className="mt-2 text-[11px] font-semibold text-brand">
          행동관리 열기 →
        </p>
      ) : null}
    </>
  );

  if (onClick) {
    return (
      <li>
        <button
          type="button"
          onClick={onClick}
          className={`${className} w-full hover:border-brand/25 hover:bg-brand-soft/30`}
        >
          {body}
        </button>
      </li>
    );
  }

  return <li className={className}>{body}</li>;
}

export function AiBriefing({
  briefing,
  onSelectMp,
}: {
  briefing?: BranchAiBriefing | null;
  onSelectMp?: (mpId: string) => void;
}) {
  if (!briefing) {
    return (
      <SectionCard eyebrow="AI Briefing" title="오늘의 지점 AI 브리핑">
        <p className="text-sm text-ink-muted">브리핑 데이터가 없습니다.</p>
      </SectionCard>
    );
  }

  return (
    <SectionCard
      eyebrow="AI Briefing"
      title={briefing.title}
      action={
        <span className="rounded-full bg-brand-muted px-2.5 py-1 text-[11px] font-semibold text-brand">
          운영형 브리핑
        </span>
      }
    >
      <div className="space-y-4">
        {BRIEFING_SECTIONS.map((section) => {
          const items = briefing[section.key] ?? [];
          if (!Array.isArray(items) || items.length === 0) return null;

          return (
            <div
              key={section.key}
              className="rounded-2xl border border-line bg-canvas/30 p-4"
            >
              <h4 className="text-sm font-bold text-ink">
                <span className="mr-1.5 text-brand">{section.number}</span>
                {section.title}
              </h4>
              <ul className="mt-3 grid gap-2 md:grid-cols-2 xl:grid-cols-3">
                {section.kind === "person"
                  ? (items as BriefingPersonItem[]).map((item) => (
                      <BriefingItemCard
                        key={`${section.key}-${item.mpId}`}
                        name={item.mpName}
                        reason={item.reason}
                        suggestedTalk={item.suggestedTalk}
                        bullets={item.bullets}
                        onClick={
                          onSelectMp
                            ? () => onSelectMp(item.mpId)
                            : undefined
                        }
                      />
                    ))
                  : (items as BriefingInsurerItem[]).map((item) => (
                      <BriefingItemCard
                        key={`${section.key}-${item.insurerId}`}
                        name={item.insurerName}
                        reason={item.reason}
                        suggestedTalk={item.suggestedTalk}
                      />
                    ))}
              </ul>
            </div>
          );
        })}
      </div>
    </SectionCard>
  );
}
