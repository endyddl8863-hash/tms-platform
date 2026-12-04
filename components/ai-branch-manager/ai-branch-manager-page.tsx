"use client";

import { useState } from "react";
import { AiBriefing } from "@/components/ai-branch-manager/ai-briefing";
import { BranchOverview } from "@/components/ai-branch-manager/branch-overview";
import { CampaignPressure } from "@/components/ai-branch-manager/campaign-pressure";
import { DataAdminPanel } from "@/components/ai-branch-manager/data-admin-panel";
import { GoalsPanel } from "@/components/ai-branch-manager/goals-panel";
import { MpActionCards } from "@/components/ai-branch-manager/mp-action-cards";
import { RecommendedActions } from "@/components/ai-branch-manager/recommended-actions";
import { formatDateDot } from "@/lib/ai-branch-manager/format";
import type { AiBranchManagerDashboard } from "@/lib/ai-branch-manager/types";

type AiBranchManagerPageProps = {
  dashboard: AiBranchManagerDashboard;
  source: "supabase" | "mock";
  message?: string;
};

export function AiBranchManagerPage({
  dashboard,
  source,
  message,
}: AiBranchManagerPageProps) {
  const [selectedMpId, setSelectedMpId] = useState<string | null>(null);

  return (
    <div className="mx-auto max-w-[1440px] space-y-5">
      <section className="animate-fade-up overflow-hidden rounded-2xl border border-line bg-surface shadow-[var(--shadow-sm)]">
        <div className="relative px-5 py-5 sm:px-7 sm:py-6">
          <div className="pointer-events-none absolute inset-y-0 right-0 w-1/2 bg-[radial-gradient(ellipse_at_top_right,rgba(200,16,46,0.08),transparent_60%)]" />
          <div className="relative flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.14em] text-brand uppercase">
                AI Branch Manager
              </p>
              <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-ink sm:text-[28px]">
                AI 지점장
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-muted">
                지점장이 매일 아침 직원별 오늘의 액션, 보험사 시책, MDRT·APC
                목표까지 한눈에 보고 바로 관리할 수 있는 운영 대시보드입니다.
                실적 숫자는 DB 기준이며, AI는 행동과 멘트만 제안합니다.
              </p>
            </div>
            <div className="space-y-2">
              <div className="rounded-xl border border-line bg-canvas/60 px-3.5 py-2">
                <p className="text-[10px] font-medium text-ink-subtle">기준일</p>
                <p className="text-sm font-bold text-ink">
                  {formatDateDot(dashboard.overview.asOfDate)}
                </p>
              </div>
              <div
                className={[
                  "rounded-xl border px-3.5 py-2",
                  source === "supabase"
                    ? "border-emerald-200 bg-emerald-50"
                    : "border-amber-200 bg-amber-50",
                ].join(" ")}
              >
                <p className="text-[10px] font-medium text-ink-subtle">
                  데이터 소스
                </p>
                <p className="text-xs font-bold text-ink">
                  {source === "supabase" ? "Supabase" : "MOCK"}
                </p>
                {message ? (
                  <p className="mt-1 text-[10px] leading-4 text-ink-muted">
                    {message}
                  </p>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="animate-fade-up-delay-1 space-y-2">
        <h3 className="px-1 text-sm font-bold text-ink">오늘의 지점 현황</h3>
        <BranchOverview overview={dashboard.overview} />
      </section>

      <div className="animate-fade-up-delay-2 space-y-5">
        <AiBriefing
          briefing={dashboard.briefing}
          onSelectMp={setSelectedMpId}
        />
        <CampaignPressure items={dashboard.campaignPressures ?? []} />
        <MpActionCards
          items={dashboard.mpActions ?? []}
          asOfDate={dashboard.overview.asOfDate}
          dataSource={source}
          selectedId={selectedMpId}
          onSelectId={setSelectedMpId}
        />
        <GoalsPanel goals={dashboard.goals} />
        <RecommendedActions items={dashboard.recommendedActions ?? []} />
        <DataAdminPanel />
      </div>
    </div>
  );
}
