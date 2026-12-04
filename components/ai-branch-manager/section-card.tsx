import { RISK_LEVEL_META, type RiskLevel } from "@/lib/ai-branch-manager/types";

export function SectionCard({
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

export function RiskBadge({ level }: { level: RiskLevel }) {
  const meta = RISK_LEVEL_META[level];
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${meta.toneClass}`}
    >
      <span aria-hidden>{meta.emoji}</span>
      {meta.label}
    </span>
  );
}
