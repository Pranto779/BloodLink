"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { AlertTriangle, Loader2, Sparkles } from "lucide-react";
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
  compact?: boolean;
}

export function AIChatbot({
  className,
  onClose,
  compact = false,
}: AIChatbotProps = {}) {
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
        "flex w-full flex-col overflow-hidden rounded-3xl border border-red-100/80 bg-white shadow-[0_1px_2px_rgba(24,24,27,0.03),0_28px_65px_-42px_rgba(127,29,29,0.4)] dark:border-red-900/40 dark:bg-card dark:shadow-black/35",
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
        className={cn(
          "min-w-0 flex-1 space-y-2 overflow-y-auto bg-[#FFF8F8] dark:bg-[#18181B]",
          compact ? "px-2.5 py-3" : "px-4 py-5 sm:px-5",
        )}
      >
        {messages.map((message) => (
          <ChatMessage key={message.id} message={message} />
        ))}

        {showSuggestions &&
          (compact ? (
            <div className="pl-[36px] pt-0.5">
              <p className="mb-1.5 text-[9px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
                Try asking
              </p>

              <div className="flex flex-wrap gap-1.5">
                {SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion.title}
                    type="button"
                    onClick={() => void handleSend(suggestion.prompt)}
                    className="rounded-full border border-red-200/80 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#B91C1C] shadow-[0_1px_2px_rgba(24,24,27,0.02)] transition-all hover:-translate-y-0.5 hover:border-[#DC2626] hover:bg-[#FEE2E2] dark:border-red-900/60 dark:bg-card dark:text-red-300 dark:hover:border-red-700 dark:hover:bg-red-950/30"
                  >
                    {suggestion.title}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="pl-[36px] pt-1">
              <p className="mb-2 text-[10px] font-bold tracking-[0.16em] text-muted-foreground uppercase">
                Try asking
              </p>

              <div className="grid gap-2 sm:grid-cols-2">
                {SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion.title}
                    type="button"
                    onClick={() => void handleSend(suggestion.prompt)}
                    className="group flex flex-col items-start gap-1.5 rounded-2xl border border-red-100/80 bg-white p-3.5 text-left shadow-[0_1px_2px_rgba(24,24,27,0.03),0_14px_30px_-26px_rgba(127,29,29,0.35)] transition-all hover:-translate-y-0.5 hover:border-red-200 hover:shadow-md dark:border-red-900/50 dark:bg-card dark:hover:border-red-500/35"
                  >
                    <span className="flex items-center gap-2 text-sm font-bold tracking-tight text-zinc-900 dark:text-white">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#FEE2E2] text-[#DC2626] transition-transform duration-300 group-hover:scale-105 dark:bg-red-950/50 dark:text-red-300">
                        <Sparkles size={12} />
                      </span>
                      {suggestion.title}
                    </span>

                    <span className="text-xs leading-5 text-muted-foreground">
                      {suggestion.prompt}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ))}

        {loading && (
          <div className="flex items-start gap-2">
            <div className="mt-3.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#DC2626] to-[#B91C1C] text-white shadow-sm shadow-red-600/25 ring-2 ring-[#FEE2E2] dark:ring-red-950/60">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            </div>
            <div className="mt-3.5 flex items-center gap-1 rounded-2xl rounded-tl-sm border border-red-100/80 bg-white px-3 py-2.5 shadow-[0_1px_2px_rgba(24,24,27,0.03)] dark:border-border dark:bg-muted/50">
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-red-400 [animation-delay:-0.2s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-red-500 [animation-delay:-0.1s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-red-600" />
            </div>
          </div>
        )}

        {error && !loading && (
          <div className="flex flex-col gap-3 rounded-2xl border border-red-200/80 bg-red-50/80 px-4 py-3 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between dark:border-red-900/60 dark:bg-red-950/25 dark:text-red-300">
            <span className="flex items-start gap-2">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              {error}
            </span>

            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleRetry}
              className="border-red-200 bg-white text-[#B91C1C] hover:border-red-300 hover:bg-red-50 dark:border-red-800 dark:bg-transparent dark:text-red-300"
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
        compact={compact}
      />
    </Card>
  );
}
