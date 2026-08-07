type PlaceholderPageProps = {
  title: string;
  description: string;
};

export function PlaceholderPage({ title, description }: PlaceholderPageProps) {
  return (
    <div className="mx-auto max-w-4xl animate-fade-up">
      <div className="rounded-2xl border border-line bg-surface px-6 py-12 text-center shadow-[var(--shadow-sm)] sm:px-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-muted text-brand">
          <span className="text-lg font-bold">TMS</span>
        </div>
        <h2 className="mt-5 text-2xl font-bold tracking-tight text-ink">
          {title}
        </h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-ink-muted">
          {description}
        </p>
        <p className="mt-6 text-xs font-medium tracking-wide text-ink-subtle">
          UI 준비 완료 · 백엔드 연동 예정
        </p>
      </div>
    </div>
  );
}
