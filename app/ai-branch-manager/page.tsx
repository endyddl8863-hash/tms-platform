import type { Metadata } from "next";
import { AiBranchManagerPage } from "@/components/ai-branch-manager/ai-branch-manager-page";
import { loadAiBranchManagerDashboard } from "@/lib/ai-branch-manager/dashboard";

export const metadata: Metadata = {
  title: "AI 지점장",
};

/** Always fetch live Supabase data — never bake MOCK into a static page. */
export const dynamic = "force-dynamic";

export default async function AiBranchManagerRoutePage() {
  const { dashboard, source, message } = await loadAiBranchManagerDashboard();

  return (
    <AiBranchManagerPage
      dashboard={dashboard}
      source={source}
      message={message}
    />
  );
}
