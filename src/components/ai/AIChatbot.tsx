"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { AlertTriangle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ChatHeader } from "@/components/ai/ChatHeader";
import { ChatMessage } from "@/components/ai/ChatMessage";
import { ChatInput } from "@/components/ai/ChatInput";
import { sendAIMessage } from "@/services/ai.service";
import { cn } from "@/lib/utils";
import type { AIMessage, AIPromptSuggestion } from "@/types/ai";

const WELCOME_MESSAGE: AIMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "Hello! I'm your BloodLink AI Assistant. I can help you with blood donation eligibility, preparation tips, donation requests, finding donors, and using BloodLink. How can I help you today?",
};

const SUGGESTIONS: AIPromptSuggestion[] = [
  {
    title: "Donation Eligibility",
    prompt: "Am I eligible to donate blood? What are the basic requirements?",
  },
  {
    title: "Before Donating",
    prompt: "How should I prepare before donating blood?",
  },
  {
    title: "Create a Request",
    prompt: "How do I create a blood donation request on BloodLink?",
  },
  {
    title: "After Donating",
    prompt: "What should I do after donating blood?",
  },
];

function createMessageId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

interface AIChatbotProps {
  className?: string;
  onClose?: () => void;
}

export function AIChatbot({ className, onClose }: AIChatbotProps = {}) {
  const [messages, setMessages] = useState<AIMessage[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    const container = scrollRef.current;
    if (!container) return;
    container.scrollTop = container.scrollHeight;
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (overrideText?: string) => {
    const text = (overrideText ?? input).trim();
    if (!text || loading) return;

    const userMessage: AIMessage = {
      id: createMessageId(),
      role: "user",
      content: text,
      createdAt: new Date().toISOString(),
    };

    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setInput("");
    setError(null);
    setLoading(true);

    try {
      const payload = nextMessages
        .filter((message) => message.id !== WELCOME_MESSAGE.id)
        .map((message) => ({
          role: message.role,
          content: message.content,
        }));

      const { reply } = await sendAIMessage({ messages: payload });

      setMessages((prev) => [
        ...prev,
        {
          id: createMessageId(),
          role: "assistant",
          content: reply,
          createdAt: new Date().toISOString(),
        },
      ]);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to send message.";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    if (loading) return;
    setMessages([WELCOME_MESSAGE]);
    setInput("");
    setError(null);
  };

  const handleRetry = () => {
    const lastUserMessage = [...messages]
      .reverse()
      .find((message) => message.role === "user");

    if (lastUserMessage) {
      void handleSend(lastUserMessage.content);
    }
  };

  const showSuggestions = messages.length === 1 && !loading;

  return (
    <Card
      className={cn(
        "flex w-full flex-col overflow-hidden rounded-3xl border-border/90 bg-card shadow-[0_1px_2px_rgba(24,24,27,0.03),0_24px_60px_-40px_rgba(127,29,29,0.35)] dark:shadow-black/30",
        className ??
          "h-[calc(100vh-11rem)] min-h-[540px] max-h-[760px]",
      )}
    >
      <ChatHeader
        onClear={handleClear}
        onClose={onClose}
        canClear={messages.length > 1}
      />

      <div
        ref={scrollRef}
        className="min-w-0 flex-1 space-y-2 overflow-y-auto bg-card px-2.5 py-3"
      >
        {messages.map((message) => (
          <ChatMessage key={message.id} message={message} />
        ))}

        {showSuggestions && (
          <div className="pl-[30px] pt-0.5">
            <div className="flex flex-wrap gap-1">
              {SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion.title}
                  type="button"
                  onClick={() => void handleSend(suggestion.prompt)}
                  className="rounded-full border border-red-200/80 bg-card px-2.5 py-1 text-[11px] font-semibold text-[#DC2626] transition hover:border-red-300 hover:bg-[#FEE2E2] dark:border-red-900/60 dark:text-red-300 dark:hover:bg-red-950/30"
                >
                  {suggestion.title}
                </button>
              ))}
            </div>
          </div>
        )}

        {loading && (
          <div className="flex items-start gap-1.5">
            <div className="mt-3.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#DC2626] to-[#B91C1C] text-white shadow-sm shadow-red-200/70">
              <Loader2 className="h-3 w-3 animate-spin" />
            </div>
            <div className="mt-3.5 flex items-center gap-1 rounded-2xl rounded-tl-sm border border-border/80 bg-muted/50 px-2.5 py-2">
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-red-400 [animation-delay:-0.2s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-red-500 [animation-delay:-0.1s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-red-600" />
            </div>
          </div>
        )}

        {error && !loading && (
          <div className="flex flex-col gap-3 rounded-2xl border border-red-200/80 bg-red-50 px-4 py-3 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
            <span className="flex items-start gap-2">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              {error}
            </span>

            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleRetry}
              className="border-red-200 bg-white text-red-700 hover:bg-red-100 dark:border-red-800 dark:bg-transparent dark:text-red-300"
            >
              Try Again
            </Button>
          </div>
        )}
      </div>

      <ChatInput
        value={input}
        onChange={setInput}
        onSend={() => void handleSend()}
        loading={loading}
        disabled={loading}
      />
    </Card>
  );
}
