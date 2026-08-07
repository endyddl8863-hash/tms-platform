import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/placeholder-page";

export const metadata: Metadata = {
  title: "설정",
};

export default function SettingsPage() {
  return (
    <PlaceholderPage
      title="설정"
      description="시스템 환경과 계정 설정을 관리하는 화면입니다."
    />
  );
}
