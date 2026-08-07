import Link from "next/link";

const stats = [
  {
    label: "활성 MP",
    value: "128",
    delta: "+6 이번 주",
    tone: "brand" as const,
  },
  {
    label: "신규 고객",
    value: "42",
    delta: "+12% 전주 대비",
    tone: "neutral" as const,
  },
  {
    label: "진행 중 리쿠르팅",
    value: "19",
    delta: "면접 7건",
    tone: "neutral" as const,
  },
  {
    label: "교육 이수율",
    value: "86%",
    delta: "목표 90%",
    tone: "brand" as const,
  },
];

const activities = [
  {
    time: "10:24",
    title: "신규 MP 등록",
    detail: "김서연 · 강남지점",
  },
  {
    time: "09:51",
    title: "고객 상담 완료",
    detail: "박민준 · 보험 리모델링",
  },
  {
    time: "09:12",
    title: "교육 과정 배정",
    detail: "신입 온보딩 · 3기",
  },
  {
    time: "어제",
    title: "KPI 리포트 생성",
    detail: "7월 실적 요약",
  },
];

const quickLinks = [
  { title: "조직관리", description: "지점·팀 구조를 관리합니다", href: "/organization" },
  { title: "MP관리", description: "매니저 프로필과 상태를 확인합니다", href: "/mp" },
  { title: "고객관리", description: "고객 현황과 상담 이력을 조회합니다", href: "/customers" },
  { title: "KPI", description: "핵심 성과 지표를 모니터링합니다", href: "/kpi" },
];

export default function HomePage() {
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <section className="animate-fade-up overflow-hidden rounded-2xl bg-[linear-gradient(135deg,#C8102E_0%,#8F0B21_55%,#2A1218_100%)] px-6 py-7 text-white shadow-[0_18px_40px_rgba(200,16,46,0.22)] sm:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-white/70">안녕하세요, 관리자님</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              오늘도 TMS에서 조직을 한눈에 관리하세요
            </h2>
            <p className="mt-3 text-sm leading-6 text-white/75 sm:text-[15px]">
              조직·MP·고객·리쿠르팅·교육·KPI를 하나의 화면에서 연결합니다.
              백엔드 연동 전, UI 기반의 첫 번째 버전입니다.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="rounded-full bg-white/12 px-3 py-1.5 text-xs font-medium ring-1 ring-white/15">
              운영 현황
            </span>
            <span className="rounded-full bg-white/12 px-3 py-1.5 text-xs font-medium ring-1 ring-white/15">
              2026.08.03
            </span>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat, index) => (
          <article
            key={stat.label}
            className={[
              "rounded-2xl border border-line bg-surface p-5 shadow-[var(--shadow-sm)] transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-md)]",
              index === 0
                ? "animate-fade-up-delay-1"
                : index === 1
                  ? "animate-fade-up-delay-2"
                  : "animate-fade-up-delay-3",
            ].join(" ")}
          >
            <p className="text-sm font-medium text-ink-muted">{stat.label}</p>
            <div className="mt-3 flex items-end justify-between gap-3">
              <p className="text-3xl font-bold tracking-tight text-ink">
                {stat.value}
              </p>
              <span
                className={[
                  "rounded-full px-2.5 py-1 text-[11px] font-semibold",
                  stat.tone === "brand"
                    ? "bg-brand-muted text-brand"
                    : "bg-canvas text-ink-muted",
                ].join(" ")}
              >
                {stat.delta}
              </span>
            </div>
          </article>
        ))}
      </section>

      <section className="grid gap-4 lg:grid-cols-5">
        <div className="animate-fade-up-delay-2 rounded-2xl border border-line bg-surface p-5 shadow-[var(--shadow-sm)] lg:col-span-3">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-ink">바로가기</h3>
              <p className="mt-1 text-sm text-ink-muted">
                자주 사용하는 관리 메뉴로 이동하세요
              </p>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {quickLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="group rounded-xl border border-line bg-canvas/50 px-4 py-4 transition-all duration-200 hover:border-brand/25 hover:bg-brand-soft"
              >
                <p className="text-sm font-bold text-ink transition-colors group-hover:text-brand">
                  {link.title}
                </p>
                <p className="mt-1 text-xs leading-5 text-ink-muted">
                  {link.description}
                </p>
              </Link>
            ))}
          </div>
        </div>

        <div className="animate-fade-up-delay-3 rounded-2xl border border-line bg-surface p-5 shadow-[var(--shadow-sm)] lg:col-span-2">
          <h3 className="text-base font-bold text-ink">최근 활동</h3>
          <p className="mt-1 text-sm text-ink-muted">시스템 주요 이벤트</p>
          <ul className="mt-5 space-y-4">
            {activities.map((item) => (
              <li key={`${item.time}-${item.title}`} className="flex gap-3">
                <div className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-ink">{item.title}</p>
                    <span className="shrink-0 text-xs text-ink-subtle">
                      {item.time}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-ink-muted">{item.detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
