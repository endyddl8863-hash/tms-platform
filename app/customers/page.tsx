import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/placeholder-page";

export const metadata: Metadata = {
  title: "고객관리",
};

export default function CustomersPage() {
  return (
    <PlaceholderPage
      title="고객관리"
      description="고객 정보와 상담 이력을 조회·관리하는 화면입니다."
    />
  );
}
