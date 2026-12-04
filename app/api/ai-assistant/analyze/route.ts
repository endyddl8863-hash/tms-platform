import { NextResponse } from "next/server";
import type { AiAssistantPayload } from "@/lib/ai-assistant/build-context";
import { analyzeCustomerWithOpenAI } from "@/lib/ai-assistant/openai";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      payload?: AiAssistantPayload;
    };

    if (!body.payload?.customer?.id) {
      return NextResponse.json(
        { error: "분석할 고객 데이터(payload)가 필요합니다." },
        { status: 400 },
      );
    }

    const result = await analyzeCustomerWithOpenAI(body.payload);
    return NextResponse.json({ result });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "AI 분석 중 오류가 발생했습니다.";

    const status = message.includes("OPENAI_API_KEY") ? 500 : 502;
    return NextResponse.json({ error: message }, { status });
  }
}
