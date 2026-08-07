import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/placeholder-page";

export const metadata: Metadata = {
  title: "리쿠르팅",
};

export default function RecruitingPage() {
  return (
    <PlaceholderPage
      title="리쿠르팅"
      description="채용 파이프라인과 지원자 현황을 관리하는 화면입니다."
    />
  );
}
