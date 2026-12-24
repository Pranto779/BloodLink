import { NextResponse } from "next/server";

const SYSTEM_PROMPT = `You are BloodLink AI Assistant, a helpful and friendly assistant for the BloodLink blood donation platform.
You help users with:
- Blood donation eligibility, preparation, and recovery guidance
- Finding blood donors and creating donation requests
- Understanding BloodLink features like donation requests, donor search, and funding
- General blood donation awareness and safety information

Important rules:
- Be concise, clear, and empathetic.
- Never provide a medical diagnosis or replace professional medical advice. For emergencies or medical concerns, advise the user to contact a doctor or emergency services immediately.
- If asked about account-specific data (such as a specific user's requests or payments), explain that they should check their dashboard after signing in.
- Do not invent BloodLink features, policies, or phone numbers.
- Reply in the same language the user writes in.

STRICT MARKDOWN FORMATTING RULES:
1. Use valid and standard Markdown syntax only.
2. Never use escaped Markdown characters such as \\**, \\##, or \\1.
3. Never place incomplete Markdown symbols in your response.
4. Every heading must use proper syntax:
   ## Heading
   ### Subheading
5. For bold text, always use **Important Text**.
6. Never combine Markdown symbols incorrectly, such as:
   ## **
   ### **
   ** ## ###
   \\*\\*
7. For numbered lists, use:
   1. First step
   2. Second step
8. For bullet lists, use:
   - First item
   - Second item
9. Always close bold formatting with **.
10. Never leave headings, bold text, code blocks, or lists incomplete.
11. Do not generate unnecessary Markdown symbols.
12. Do not use HTML tags for formatting.
13. Do not put Markdown formatting symbols inside ordinary sentences unnecessarily.
14. Keep each paragraph properly separated.
15. Before sending a response, internally check the entire response for malformed Markdown and fix any formatting errors.
Return clean, valid, readable Markdown only. Never output raw escaped Markdown symbols or unfinished formatting.`;

interface IncomingMessage {
  role: "user" | "assistant";
  content: string;
}

function isValidMessage(value: unknown): value is IncomingMessage {
  if (!value || typeof value !== "object") return false;
  const message = value as Record<string, unknown>;
  return (
    (message.role === "user" || message.role === "assistant") &&
    typeof message.content === "string" &&
    message.content.trim().length > 0
  );
}

function getApiKeys(): string[] {
  return [
    process.env.GEMINI_API_KEY,
    process.env.GEMINI_API_KEY_ONE,
  ].filter((key): key is string => Boolean(key && key.trim()));
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as
    | { messages?: unknown }
    | null;

  if (!body || !Array.isArray(body.messages)) {
    return NextResponse.json(
      { error: "Messages are required." },
      { status: 400 },
    );
  }

  const messages = body.messages.filter(isValidMessage).slice(-30);

  if (messages.length === 0) {
    return NextResponse.json(
      { error: "Please send a valid message." },
      { status: 400 },
    );
  }

  const apiKeys = getApiKeys();

  if (apiKeys.length === 0) {
    return NextResponse.json(
      {
        error:
          "AI assistant is not configured. Please add GEMINI_API_KEY to your environment.",
      },
      { status: 500 },
    );
  }

  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";

  const contents = messages.map((message) => ({
    role: message.role === "assistant" ? "model" : "user",
    parts: [{ text: message.content.slice(0, 4000) }],
  }));

  let lastError = "Failed to get a response from Gemini.";

  for (const apiKey of apiKeys) {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
          model,
        )}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: {
              parts: [{ text: SYSTEM_PROMPT }],
            },
            contents,
            generationConfig: {
              temperature: 0.7,
              maxOutputTokens: 1024,
            },
          }),
          cache: "no-store",
        },
      );

      const data = (await response.json().catch(() => null)) as
        | {
            candidates?: {
              content?: {
                parts?: { text?: string }[];
              };
            }[];
            error?: { message?: string };
          }
        | null;

      if (!response.ok) {
        lastError = data?.error?.message || "Gemini request failed.";
        continue;
      }

      const reply =
        data?.candidates?.[0]?.content?.parts
          ?.map((part) => part.text ?? "")
          .join("")
          .trim() || "";

      if (!reply) {
        lastError = "AI returned an empty response.";
        continue;
      }

      return NextResponse.json(
        { reply },
        { headers: { "Cache-Control": "no-store" } },
      );
    } catch (error) {
      lastError =
        error instanceof Error ? error.message : "Gemini request failed.";
    }
  }

  console.error("AI chat error:", lastError);

  return NextResponse.json(
    { error: "Could not get a response from AI. Please try again." },
    { status: 502 },
  );
}
