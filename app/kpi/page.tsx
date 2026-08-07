import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/placeholder-page";

export const metadata: Metadata = {
  title: "KPI",
};

export default function KpiPage() {
  return (
    <PlaceholderPage
      title="KPI"
      description="핵심 성과 지표와 리포트를 확인하는 화면입니다."
    />
  );
}
