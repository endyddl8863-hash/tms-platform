import OpenAI from "openai";
import {
  AI_ASSISTANT_SYSTEM_PROMPT,
  buildAiUserPrompt,
} from "@/lib/ai-assistant/prompts";
import type { AiAssistantPayload } from "@/lib/ai-assistant/build-context";
import {
  normalizeAiAnalysisResult,
  type AiAnalysisResult,
} from "@/lib/ai-assistant/types";

function getOpenAiApiKey() {
  const key = process.env.OPENAI_API_KEY?.trim();
  if (!key) {
    throw new Error(
      "Missing environment variable: OPENAI_API_KEY. .env.local에 OpenAI API 키를 설정하세요.",
    );
  }
  return key;
}

function getOpenAiModel() {
  return process.env.OPENAI_MODEL?.trim() || "gpt-5.6";
}

function extractResponseText(response: {
  output_text?: string;
  output?: Array<{
    type?: string;
    content?: Array<{ type?: string; text?: string }>;
  }>;
}) {
  if (response.output_text?.trim()) {
    return response.output_text.trim();
  }

  const texts: string[] = [];
  for (const item of response.output ?? []) {
    for (const content of item.content ?? []) {
      if (content.type === "output_text" && content.text) {
        texts.push(content.text);
      }
    }
  }

  return texts.join("\n").trim();
}

function parseJsonContent(content: string) {
  const trimmed = content.trim();
  try {
    return JSON.parse(trimmed) as unknown;
  } catch {
    const start = trimmed.indexOf("{");
    const end = trimmed.lastIndexOf("}");
    if (start >= 0 && end > start) {
      return JSON.parse(trimmed.slice(start, end + 1)) as unknown;
    }
    throw new Error("AI 응답에서 JSON을 파싱하지 못했습니다.");
  }
}

/**
 * Sends customer/consultations/notes context to a GPT-5 series model
 * and returns a normalized analysis JSON for the UI cards.
 */
export async function analyzeCustomerWithOpenAI(
  payload: AiAssistantPayload,
): Promise<AiAnalysisResult> {
  const client = new OpenAI({ apiKey: getOpenAiApiKey() });
  const model = getOpenAiModel();

  const context = {
    customer: {
      ...payload.customer,
      assignedMp: payload.assignedMp,
      memo: payload.memo,
      contractScheduledDate: payload.contractScheduledDate,
      lastConsultationDate: payload.lastConsultationDate,
    },
    consultations: payload.consultations,
    notes: payload.notes,
  };

  const response = await client.responses.create({
    model,
    instructions: AI_ASSISTANT_SYSTEM_PROMPT,
    input: [
      {
        role: "user",
        content: [
          {
            type: "input_text",
            text: buildAiUserPrompt(context),
          },
        ],
      },
    ],
    text: {
      format: {
        type: "json_object",
      },
    },
  });

  const content = extractResponseText(response);
  if (!content) {
    throw new Error("OpenAI 응답이 비어 있습니다.");
  }

  return normalizeAiAnalysisResult(parseJsonContent(content));
}
