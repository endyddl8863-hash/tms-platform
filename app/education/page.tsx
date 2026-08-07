import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/placeholder-page";

export const metadata: Metadata = {
  title: "교육",
};

export default function EducationPage() {
  return (
    <PlaceholderPage
      title="교육"
      description="교육 과정 배정과 이수 현황을 관리하는 화면입니다."
    />
  );
}
