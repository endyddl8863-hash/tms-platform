"use client";

import { BellIcon, MenuIcon, SearchIcon } from "@/components/icons";
import { getPageTitle } from "@/lib/navigation";
import { usePathname } from "next/navigation";

type HeaderProps = {
  onMenuClick: () => void;
};

export function Header({ onMenuClick }: HeaderProps) {
  const pathname = usePathname();
  const title = getPageTitle(pathname);

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface/90 backdrop-blur-md">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          aria-label="메뉴 열기"
          onClick={onMenuClick}
          className="rounded-xl p-2 text-ink-muted transition-colors hover:bg-canvas hover:text-ink lg:hidden"
        >
          <MenuIcon />
        </button>

        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-medium tracking-[0.08em] text-ink-subtle uppercase">
            Taein Management System
          </p>
          <h1 className="truncate text-lg font-bold tracking-tight text-ink sm:text-[20px]">
            {title}
          </h1>
        </div>

        <div className="hidden items-center md:flex">
          <label className="relative block w-[240px] lg:w-[280px]">
            <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-subtle">
              <SearchIcon />
            </span>
            <input
              type="search"
              placeholder="메뉴 또는 기능 검색"
              className="h-10 w-full rounded-xl border border-line bg-canvas/70 pr-3 pl-9 text-sm text-ink outline-none transition-[border-color,box-shadow,background] placeholder:text-ink-subtle focus:border-brand/40 focus:bg-surface focus:shadow-[0_0_0_3px_var(--ring)]"
            />
          </label>
        </div>

        <button
          type="button"
          aria-label="알림"
          className="relative rounded-xl p-2 text-ink-muted transition-colors hover:bg-canvas hover:text-ink"
        >
          <BellIcon />
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-brand ring-2 ring-surface" />
        </button>

        <div className="hidden h-8 w-px bg-line sm:block" />

        <div className="hidden items-center gap-2.5 sm:flex">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand text-sm font-bold text-white">
            관
          </span>
          <div className="hidden leading-tight lg:block">
            <p className="text-sm font-semibold text-ink">관리자</p>
            <p className="text-xs text-ink-subtle">본사</p>
          </div>
        </div>
      </div>
    </header>
  );
}
