export function formatWon(amount: number | null | undefined) {
  if (amount == null || Number.isNaN(amount) || amount <= 0) return "0원";
  if (amount >= 10000) {
    const man = amount / 10000;
    const text =
      Number.isInteger(man) || man >= 100
        ? man.toLocaleString("ko-KR", { maximumFractionDigits: 0 })
        : man.toLocaleString("ko-KR", { maximumFractionDigits: 1 });
    return `${text}만원`;
  }
  return `${amount.toLocaleString("ko-KR")}원`;
}

export function formatPercent(rate: number | null | undefined) {
  if (rate == null || Number.isNaN(rate)) return "0%";
  return `${Math.round(rate * 100)}%`;
}

export function formatDateDot(value: string | null | undefined) {
  if (!value) return "-";
  return value.replaceAll("-", ".");
}
