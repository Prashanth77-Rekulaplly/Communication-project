import Groq from "groq-sdk";
import type { AnalysisResponse, GeminiAnalysis } from "../../../types";

interface AnalysisRequest {
  transcript: string;
}

interface ErrorResponse {
  error: string;
}

const SYSTEM_PROMPT = `You are a professional communication coach.

Analyze the user's speech transcript for:
1. Grammar correctness
2. Sentence clarity
3. Fluency and flow
4. Vocabulary richness
5. Filler words
6. Repeated words
7. Sentence structure
8. Naturalness

Return ONLY valid JSON matching the provided schema.

Rules:
- All scores must be integers from 0 to 100.
- If there are no filler words, return [].
- If there are no repeated words, return [].
- If there are no grammar mistakes, return [].
- Do NOT invent mistakes.
- Analyze ONLY the user's transcript.
- Do not judge intelligence, personality, or character.
- If the transcript is short, still provide useful analysis.
- "correctedSentence" must be grammatically corrected.
- "naturalSentence" must sound natural and conversational.
- "originalSentence" must represent the user's actual transcript.
- Provide one practical communication tip.`;

function validateAnalysis(data: unknown): GeminiAnalysis | null {
  if (!data || typeof data !== "object") {
    return null;
  }

  const obj = data as Record<string, unknown>;

  const requiredNumbers = [
    "overall",
    "grammar",
    "clarity",
    "fluency",
    "vocabulary",
  ];

  for (const key of requiredNumbers) {
    const value = obj[key];

    if (
      typeof value !== "number" ||
      !Number.isInteger(value) ||
      value < 0 ||
      value > 100
    ) {
      return null;
    }
  }

  const requiredArrays = [
    "fillerWords",
    "repeatedWords",
    "mistakes",
  ];

  for (const key of requiredArrays) {
    if (!Array.isArray(obj[key])) {
      return null;
    }
  }

  const requiredStrings = [
    "originalSentence",
    "correctedSentence",
    "naturalSentence",
    "summary",
    "tip",
  ];

  for (const key of requiredStrings) {
    if (typeof obj[key] !== "string") {
      return null;
    }
  }

  const mistakes = obj.mistakes as unknown[];

  for (const mistake of mistakes) {
    if (!mistake || typeof mistake !== "object") {
      return null;
    }

    const item = mistake as Record<string, unknown>;

    if (
      typeof item.original !== "string" ||
      typeof item.correction !== "string" ||
      typeof item.explanation !== "string"
    ) {
      return null;
    }
  }

  return obj as unknown as GeminiAnalysis;
}

function createErrorResponse(
  message: string,
  status: number,
): Response {
  return Response.json(
    { error: message } satisfies ErrorResponse,
    { status },
  );
}

export async function POST(request: Request): Promise<Response> {
  try {
    const apiKey = process.env.GROQ_API_KEY;

    if (!apiKey || apiKey.trim() === "") {
      console.error("GROQ_API_KEY is not configured");

      return createErrorResponse(
        "Analysis service not configured",
        500,
      );
    }

    let body: AnalysisRequest;

    try {
      body = await request.json();
    } catch {
      return createErrorResponse(
        "Invalid request body",
        400,
      );
    }

    const transcript = body?.transcript?.trim();

    if (!transcript) {
      return createErrorResponse(
        "Transcript is required",
        400,
      );
    }

    const groq = new Groq({
      apiKey,
    });

    const response = await groq.chat.completions.create({
      model: "openai/gpt-oss-120b",

      messages: [
        {
          role: "system",
          content: SYSTEM_PROMPT,
        },
        {
          role: "user",
          content: transcript,
        },
      ],

      temperature: 0.2,

      // Keep the requested output-token limit.
      max_tokens: 6080,

      // Do not return reasoning tokens to the application.
      include_reasoning: false,

      // Force the model to follow our exact JSON structure.
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "communication_analysis",
          strict: true,
          schema: {
            type: "object",

            properties: {
              overall: {
                type: "integer",
                minimum: 0,
                maximum: 100,
              },

              grammar: {
                type: "integer",
                minimum: 0,
                maximum: 100,
              },

              clarity: {
                type: "integer",
                minimum: 0,
                maximum: 100,
              },

              fluency: {
                type: "integer",
                minimum: 0,
                maximum: 100,
              },

              vocabulary: {
                type: "integer",
                minimum: 0,
                maximum: 100,
              },

              fillerWords: {
                type: "array",
                items: {
                  type: "string",
                },
              },

              repeatedWords: {
                type: "array",
                items: {
                  type: "string",
                },
              },

              mistakes: {
                type: "array",
                items: {
                  type: "object",

                  properties: {
                    original: {
                      type: "string",
                    },

                    correction: {
                      type: "string",
                    },

                    explanation: {
                      type: "string",
                    },
                  },

                  required: [
                    "original",
                    "correction",
                    "explanation",
                  ],

                  additionalProperties: false,
                },
              },

              originalSentence: {
                type: "string",
              },

              correctedSentence: {
                type: "string",
              },

              naturalSentence: {
                type: "string",
              },

              summary: {
                type: "string",
              },

              tip: {
                type: "string",
              },
            },

            required: [
              "overall",
              "grammar",
              "clarity",
              "fluency",
              "vocabulary",
              "fillerWords",
              "repeatedWords",
              "mistakes",
              "originalSentence",
              "correctedSentence",
              "naturalSentence",
              "summary",
              "tip",
            ],

            additionalProperties: false,
          },
        },
      },
    });

    const text = response.choices[0]?.message?.content?.trim();

    if (!text) {
      console.error("Groq returned an empty response");

      return createErrorResponse(
        "Analysis failed",
        500,
      );
    }

    let parsed: unknown;

    try {
      parsed = JSON.parse(text);
    } catch {
      console.error(
        "Failed to parse Groq JSON:",
        text,
      );

      return createErrorResponse(
        "Analysis failed",
        500,
      );
    }

    const analysis = validateAnalysis(parsed);

    if (!analysis) {
      console.error(
        "Groq returned an invalid analysis structure:",
        parsed,
      );

      return createErrorResponse(
        "Analysis failed",
        500,
      );
    }

    return Response.json({
      analysis,
    } satisfies AnalysisResponse);
  } catch (error) {
    console.error("Groq API error:", error);

    const message =
      error instanceof Error
        ? error.message
        : String(error);

    console.error(
      "Groq API error details:",
      message,
    );

    return createErrorResponse(
      "Analysis service temporarily unavailable. Please try again.",
      503,
    );
  }
}