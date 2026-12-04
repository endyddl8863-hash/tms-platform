import "server-only";

import { createClient } from "@/lib/supabase/server";
import { hasSupabasePublicEnv } from "@/lib/supabase/env";
import { buildDashboardFromSource } from "@/lib/ai-branch-manager/build-dashboard";
import { MOCK_AI_BRANCH_MANAGER_DASHBOARD } from "@/lib/ai-branch-manager/mock-data";
import {
  getAIActions,
  getAPCProgress,
  getBranchDailyStats,
  getDailyMpActions,
  getInsurerIncentives,
  getMDRTProgress,
  getMPIncentiveProgress,
  getMPMembers,
  getMPPerformance,
} from "@/lib/ai-branch-manager/repository";
import type { AiBranchManagerDashboard } from "@/lib/ai-branch-manager/types";

export type DashboardLoadResult = {
  dashboard: AiBranchManagerDashboard;
  source: "supabase" | "mock";
  message?: string;
};

function isMissingRelationError(error: unknown) {
  const message =
    error instanceof Error
      ? error.message
      : typeof error === "string"
        ? error
        : "";
  return (
    /Could not find the table/i.test(message) ||
    /schema cache/i.test(message) ||
    /relation .* does not exist/i.test(message) ||
    /PGRST205/i.test(message)
  );
}

/**
 * Secondary tables must not wipe a successful `mp_members` load.
 * Missing relations and transient query errors both soft-fail to fallback.
 */
async function safeLoad<T>(loader: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await loader();
  } catch {
    return fallback;
  }
}

/**
 * Loads AI Branch Manager dashboard.
 *
 * - No env → MOCK
 * - Core table `mp_members` missing → MOCK + migration guidance
 * - Supabase connected (even if empty) → source "supabase" (never force MOCK for empty)
 */
export async function loadAiBranchManagerDashboard(): Promise<DashboardLoadResult> {
  if (!hasSupabasePublicEnv()) {
    return {
      dashboard: MOCK_AI_BRANCH_MANAGER_DASHBOARD,
      source: "mock",
      message: "Supabase 환경 변수 없음 — MOCK DATA 사용",
    };
  }

  try {
    const client = await createClient();
    const asOf = new Date();
    const year = asOf.getFullYear();
    const month = asOf.getMonth() + 1;
    const preferredDate = "2026-08-10";
    const today = asOf.toISOString().slice(0, 10);

    // Core table probe — if mp_members is absent, schema is not applied yet.
    let members;
    try {
      members = await getMPMembers(client);
    } catch (error) {
      if (isMissingRelationError(error)) {
        return {
          dashboard: MOCK_AI_BRANCH_MANAGER_DASHBOARD,
          source: "mock",
          message:
            "public.mp_members 테이블 없음 — supabase/APPLY_AI_BRANCH_MANAGER.sql 을 Supabase SQL Editor에서 실행하세요. 현재 MOCK DATA 사용",
        };
      }
      throw error;
    }

    const [
      performances,
      incentives,
      mdrtRows,
      apcRows,
      branchStats,
      actions,
      dailyActions,
      incentiveProgress,
    ] = await Promise.all([
      safeLoad(() => getMPPerformance(client, { year, month }), []),
      safeLoad(() => getInsurerIncentives(client), []),
      safeLoad(() => getMDRTProgress(client, { year }), []),
      safeLoad(() => getAPCProgress(client, { year }), []),
      safeLoad(() => getBranchDailyStats(client), []),
      safeLoad(() => getAIActions(client, { status: "pending" }), []),
      safeLoad(() => getDailyMpActions(client), []),
      safeLoad(() => getMPIncentiveProgress(client), []),
    ]);

    let resolvedPerformances = performances;
    let resolvedYear = year;
    let resolvedMonth = month;
    let asOfDate = today;

    if (resolvedPerformances.length === 0) {
      const seeded = await safeLoad(
        () => getMPPerformance(client, { year: 2026, month: 8 }),
        [],
      );
      if (seeded.length > 0) {
        resolvedPerformances = seeded;
        resolvedYear = 2026;
        resolvedMonth = 8;
        asOfDate = preferredDate;
      }
    }

    const preferredBranch =
      branchStats.find((row) => row.date === preferredDate) ?? branchStats[0];
    if (preferredBranch) {
      asOfDate = preferredBranch.date;
    }

    const preferredDaily =
      dailyActions.filter((row) => row.date === asOfDate).length > 0
        ? dailyActions.filter((row) => row.date === asOfDate)
        : dailyActions.filter((row) => row.date === preferredDate).length > 0
          ? dailyActions.filter((row) => row.date === preferredDate)
          : dailyActions;

    const dashboard = buildDashboardFromSource({
      members,
      performances: resolvedPerformances,
      incentives,
      mdrtRows,
      apcRows,
      branchStats: preferredBranch
        ? [preferredBranch, ...branchStats]
        : branchStats,
      actions,
      dailyActions: preferredDaily,
      incentiveProgress,
      asOfDate,
      year: resolvedYear,
      month: resolvedMonth,
    });

    return {
      dashboard,
      source: "supabase",
      message:
        members.length === 0
          ? "Supabase 연결됨 · mp_members 비어 있음 (시드/실적 입력 필요)"
          : `Supabase 실적/목표 데이터 사용 · MP ${members.length}명`,
    };
  } catch (error) {
    const detail =
      error instanceof Error ? error.message : "알 수 없는 Supabase 오류";

    if (isMissingRelationError(error)) {
      return {
        dashboard: MOCK_AI_BRANCH_MANAGER_DASHBOARD,
        source: "mock",
        message: `스키마 미적용 — supabase/APPLY_AI_BRANCH_MANAGER.sql 실행 필요 (${detail})`,
      };
    }

    return {
      dashboard: MOCK_AI_BRANCH_MANAGER_DASHBOARD,
      source: "mock",
      message: `Supabase 조회 실패 — MOCK DATA 사용 (${detail})`,
    };
  }
}

/** Backward-compatible helper used by existing page imports. */
export async function getAiBranchManagerDashboard(): Promise<AiBranchManagerDashboard> {
  const result = await loadAiBranchManagerDashboard();
  return result.dashboard;
}
