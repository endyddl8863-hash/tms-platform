import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/placeholder-page";

export const metadata: Metadata = {
  title: "조직관리",
};

export default function OrganizationPage() {
  return (
    <PlaceholderPage
      title="조직관리"
      description="지점, 팀, 조직도를 관리하는 화면입니다. 곧 상세 기능이 추가됩니다."
    />
  );
}
