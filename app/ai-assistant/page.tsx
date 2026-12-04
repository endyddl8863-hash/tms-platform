import type { Metadata } from "next";
import { AiAssistantPage } from "@/components/ai-assistant/ai-assistant-page";

export const metadata: Metadata = {
  title: "AI 보험비서",
};

export default function AiAssistantRoutePage() {
  return <AiAssistantPage />;
}
