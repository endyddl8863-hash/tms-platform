import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/placeholder-page";

export const metadata: Metadata = {
  title: "MP관리",
};

export default function MpPage() {
  return (
    <PlaceholderPage
      title="MP관리"
      description="매니저(MP) 프로필, 상태, 배정을 관리하는 화면입니다."
    />
  );
}
