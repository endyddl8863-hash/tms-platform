export { buildAiAssistantPayload } from "@/lib/ai-assistant/build-context";
export { analyzeCustomerWithOpenAI } from "@/lib/ai-assistant/openai";
export {
  AI_ASSISTANT_SYSTEM_PROMPT,
  buildAiUserPrompt,
} from "@/lib/ai-assistant/prompts";
export { normalizeAiAnalysisResult } from "@/lib/ai-assistant/types";

export type {
  AiAssistantPayload,
  AiConsultationContext,
  AiCustomerContext,
  AiNoteContext,
} from "@/lib/ai-assistant/build-context";

export type { AiAnalysisResult } from "@/lib/ai-assistant/types";
