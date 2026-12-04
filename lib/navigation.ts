export type NavItem = {
  label: string;
  href: string;
  icon: NavIconName;
};

export type NavIconName =
  | "dashboard"
  | "organization"
  | "mp"
  | "customers"
  | "ai-assistant"
  | "ai-branch-manager"
  | "recruiting"
  | "education"
  | "kpi"
  | "settings";

export const NAV_ITEMS: NavItem[] = [
  { label: "대시보드", href: "/", icon: "dashboard" },
  { label: "조직관리", href: "/organization", icon: "organization" },
  { label: "MP관리", href: "/mp", icon: "mp" },
  { label: "고객관리", href: "/customers", icon: "customers" },
  { label: "🤖 AI 보험비서", href: "/ai-assistant", icon: "ai-assistant" },
  { label: "AI 지점장", href: "/ai-branch-manager", icon: "ai-branch-manager" },
  { label: "리쿠르팅", href: "/recruiting", icon: "recruiting" },
  { label: "교육", href: "/education", icon: "education" },
  { label: "KPI", href: "/kpi", icon: "kpi" },
  { label: "설정", href: "/settings", icon: "settings" },
];

export function getPageTitle(pathname: string): string {
  const exact = NAV_ITEMS.find((item) => item.href === pathname);
  if (exact) return exact.label;
  return "TMS";
}
