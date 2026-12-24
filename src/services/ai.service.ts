import type { AIChatRequest, AIChatResponse } from "@/types/ai";

export async function sendAIMessage(
  payload: AIChatRequest,
  signal?: AbortSignal,
): Promise<AIChatResponse> {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  if (!API_URL) {
    throw new Error("AI API URL is not configured.");
  }

  const response = await fetch(`${API_URL}/ai/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
    signal,
  });

  const json = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      json?.message ||
        json?.error ||
        "Failed to get a response from AI.",
    );
  }

  if (!json?.reply) {
    throw new Error("AI returned an empty response.");
  }

  return {
    reply: json.reply,
  };
}