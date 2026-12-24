export type ChatRole = "user" | "assistant";

export interface AIMessage {
  id: string;
  role: ChatRole;
  content: string;
  createdAt?: string;
}

export interface AIChatRequest {
  messages: {
    role: ChatRole;
    content: string;
  }[];
}

export interface AIChatResponse {
  reply: string;
  error?: string;
}

export interface AIPromptSuggestion {
  title: string;
  prompt: string;
}
