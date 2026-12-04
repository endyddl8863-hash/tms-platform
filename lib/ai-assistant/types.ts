export type AiAnalysisResult = {
  customerSummary: string;
  contractProbability: number;
  personality: string;
  recommendedProducts: string[];
  consultationStrategy: string;
  openingScript: string;
  objections: Array<string | { objection: string; reply: string }>;
  closingScript: string;
  precautions: string[];
  nextActions: string[];
};

export const AI_ANALYSIS_RESULT_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: [
    "customerSummary",
    "contractProbability",
    "personality",
    "recommendedProducts",
    "consultationStrategy",
    "openingScript",
    "objections",
    "closingScript",
    "precautions",
    "nextActions",
  ],
  properties: {
    customerSummary: { type: "string" },
    contractProbability: { type: "number" },
    personality: { type: "string" },
    recommendedProducts: {
      type: "array",
      items: { type: "string" },
    },
    consultationStrategy: { type: "string" },
    openingScript: { type: "string" },
    objections: {
      type: "array",
      items: {
        anyOf: [
          { type: "string" },
          {
            type: "object",
            additionalProperties: false,
            required: ["objection", "reply"],
            properties: {
              objection: { type: "string" },
              reply: { type: "string" },
            },
          },
        ],
      },
    },
    closingScript: { type: "string" },
    precautions: {
      type: "array",
      items: { type: "string" },
    },
    nextActions: {
      type: "array",
      items: { type: "string" },
    },
  },
} as const;

export function normalizeAiAnalysisResult(raw: unknown): AiAnalysisResult {
  if (!raw || typeof raw !== "object") {
    throw new Error("AI 응답이 올바른 JSON 객체가 아닙니다.");
  }

  const data = raw as Record<string, unknown>;

  const asString = (value: unknown, fallback = "") =>
    typeof value === "string" ? value.trim() : fallback;

  const asStringArray = (value: unknown) =>
    Array.isArray(value)
      ? value
          .map((item) => {
            if (typeof item === "string") return item.trim();
            if (item && typeof item === "object") {
              const record = item as Record<string, unknown>;
              if (typeof record.name === "string") {
                const reason =
                  typeof record.reason === "string" ? ` — ${record.reason}` : "";
                return `${record.name}${reason}`.trim();
              }
            }
            return "";
          })
          .filter(Boolean)
      : [];

  const objections = Array.isArray(data.objections)
    ? data.objections
        .map((item) => {
          if (typeof item === "string") return item.trim();
          if (item && typeof item === "object") {
            const record = item as Record<string, unknown>;
            const objection = asString(record.objection);
            const reply = asString(record.reply);
            if (objection || reply) {
              return { objection, reply };
            }
          }
          return null;
        })
        .filter(
          (
            item,
          ): item is string | { objection: string; reply: string } =>
            item !== null,
        )
    : [];

  const probabilityRaw = data.contractProbability;
  let contractProbability = 0;
  if (typeof probabilityRaw === "number") {
    contractProbability = probabilityRaw;
  } else if (typeof probabilityRaw === "string") {
    contractProbability = Number(probabilityRaw.replace("%", ""));
  }

  if (Number.isNaN(contractProbability)) contractProbability = 0;
  if (contractProbability > 1 && contractProbability <= 100) {
    contractProbability = contractProbability / 100;
  }
  contractProbability = Math.max(0, Math.min(1, contractProbability));

  return {
    customerSummary: asString(data.customerSummary),
    contractProbability,
    personality: asString(data.personality),
    recommendedProducts: asStringArray(data.recommendedProducts),
    consultationStrategy: asString(data.consultationStrategy),
    openingScript: asString(data.openingScript),
    objections,
    closingScript: asString(data.closingScript),
    precautions: asStringArray(data.precautions),
    nextActions: asStringArray(data.nextActions),
  };
}
