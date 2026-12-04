import type { ContractStatus, CustomerGrade, CustomerStatus } from "@/lib/customers";
import {
  CONTRACT_STYLES,
  GRADE_STYLES,
  STATUS_STYLES,
} from "@/lib/customers";

export function StatusBadge({ status }: { status: CustomerStatus }) {
  const style = STATUS_STYLES[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap ${style.bg} ${style.text} ${style.border}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      {status}
    </span>
  );
}

export function GradeBadge({ grade }: { grade: CustomerGrade }) {
  const style = GRADE_STYLES[grade];

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${style.bg} ${style.text}`}
    >
      {grade}
    </span>
  );
}

export function ContractBadge({ status }: { status: ContractStatus }) {
  const style = CONTRACT_STYLES[status];

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${style.bg} ${style.text}`}
    >
      {status}
    </span>
  );
}
