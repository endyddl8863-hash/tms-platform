export function ApcPeriodDots({
  achieved,
  max,
  className = "",
}: {
  achieved: number;
  max: number;
  className?: string;
}) {
  const dots = Array.from({ length: max }, (_, index) => index < achieved);

  return (
    <div className={className}>
      <p className="tracking-[0.2em] text-sm text-brand" aria-hidden>
        {dots.map((filled) => (filled ? "●" : "○")).join(" ")}
      </p>
      <p className="mt-1.5 text-[11px] font-semibold text-ink">
        {achieved} / {max} 달성
      </p>
    </div>
  );
}
