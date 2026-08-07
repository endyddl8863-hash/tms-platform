"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CloseIcon, NavIcon } from "@/components/icons";
import { NAV_ITEMS } from "@/lib/navigation";

type SidebarProps = {
  open: boolean;
  onClose: () => void;
};

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Sidebar({ open, onClose }: SidebarProps) {
  const pathname = usePathname();

  return (
    <>
      {open ? (
        <button
          type="button"
          aria-label="사이드바 닫기"
          className="animate-fade-in fixed inset-0 z-40 bg-ink/40 backdrop-blur-[2px] lg:hidden"
          onClick={onClose}
        />
      ) : null}

      <aside
        className={[
          "fixed inset-y-0 left-0 z-50 flex w-[272px] flex-col bg-sidebar text-white",
          "transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
          open ? "translate-x-0" : "-translate-x-full",
          "lg:translate-x-0",
        ].join(" ")}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/6 px-5">
          <Link
            href="/"
            onClick={onClose}
            className="group flex items-center gap-3"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand text-sm font-bold tracking-tight shadow-[0_8px_20px_rgba(200,16,46,0.35)] transition-transform duration-200 group-hover:scale-[1.03]">
              T
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-[17px] font-bold tracking-[0.04em]">
                TMS
              </span>
              <span className="mt-1 text-[11px] font-medium text-white/45">
                Taein Management System
              </span>
            </span>
          </Link>

          <button
            type="button"
            aria-label="메뉴 닫기"
            onClick={onClose}
            className="rounded-lg p-2 text-white/60 transition-colors hover:bg-white/8 hover:text-white lg:hidden"
          >
            <CloseIcon />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-5">
          <p className="mb-3 px-3 text-[11px] font-semibold tracking-[0.12em] text-white/35 uppercase">
            메뉴
          </p>
          <ul className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onClose}
                    className={[
                      "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] font-medium transition-all duration-200",
                      active
                        ? "bg-brand text-white shadow-[0_10px_24px_rgba(200,16,46,0.28)]"
                        : "text-white/70 hover:bg-sidebar-hover hover:text-white",
                    ].join(" ")}
                  >
                    {active ? (
                      <span className="absolute top-1/2 left-0 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-white/90" />
                    ) : null}
                    <NavIcon
                      name={item.icon}
                      className={[
                        "h-[18px] w-[18px] transition-transform duration-200",
                        active ? "scale-105" : "opacity-80 group-hover:opacity-100",
                      ].join(" ")}
                    />
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="border-t border-white/6 p-4">
          <div className="rounded-xl bg-white/4 px-3 py-3 ring-1 ring-white/6">
            <p className="text-[11px] font-medium text-white/40">로그인 계정</p>
            <div className="mt-2 flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-muted text-sm font-bold text-brand">
                관
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-white">
                  관리자
                </p>
                <p className="truncate text-xs text-white/40">
                  admin@taein.co.kr
                </p>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
