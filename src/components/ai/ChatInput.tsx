"use client";

import { useEffect, useRef } from "react";
import { Loader2, SendHorizonal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  loading?: boolean;
  disabled?: boolean;
  compact?: boolean;
}

export function ChatInput({
  value,
  onChange,
  onSend,
  loading = false,
  disabled = false,
  compact = false,
}: ChatInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    textarea.style.height = "auto";
    textarea.style.height = `${Math.min(textarea.scrollHeight, 72)}px`;
  }, [value]);

  const canSend = value.trim().length > 0 && !loading && !disabled;

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSend) return;
    onSend();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      if (canSend) onSend();
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        "shrink-0 border-t border-red-100/80 bg-white dark:border-red-950/50 dark:bg-card",
        compact ? "px-2.5 py-2" : "px-4 py-3 sm:px-5",
      )}
    >
      <div
        className={cn(
          "flex items-end rounded-2xl border border-red-100/80 bg-[#FFF8F8] shadow-[inset_0_1px_2px_rgba(24,24,27,0.02)] transition-all focus-within:border-red-300 focus-within:ring-2 focus-within:ring-red-500/10 dark:border-red-900/50 dark:bg-muted/30 dark:focus-within:border-red-700",
          compact ? "gap-1.5 px-2 py-1.5" : "gap-2 px-3 py-2",
        )}
      >
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={handleKeyDown}
          rows={1}
          disabled={disabled}
          placeholder="Reply to BloodLink AI..."
          className={cn(
            "max-h-[72px] min-w-0 flex-1 resize-none bg-transparent py-1 text-zinc-900 outline-none placeholder:text-muted-foreground disabled:opacity-60 dark:text-zinc-100",
            compact ? "min-h-[30px] text-xs" : "min-h-[36px] text-sm",
          )}
        />

        <Button
          type="submit"
          disabled={!canSend}
          size="icon"
          className={cn(
            "shrink-0 bg-gradient-to-br from-[#DC2626] to-[#B91C1C] shadow-sm shadow-red-600/20 transition-all hover:-translate-y-0.5 hover:shadow-md hover:shadow-red-600/25 disabled:translate-y-0 disabled:from-red-300 disabled:to-red-300 disabled:opacity-60 disabled:shadow-none dark:disabled:from-red-900 dark:disabled:to-red-900",
            compact ? "h-8 w-8 rounded-full" : "h-9 w-9 rounded-xl",
          )}
          aria-label="Send message"
        >
          {loading ? (
            <Loader2
              className={cn("animate-spin", compact ? "h-3 w-3" : "h-4 w-4")}
            />
          ) : (
            <SendHorizonal
              className={compact ? "h-3 w-3" : "h-4 w-4"}
            />
          )}
        </Button>
      </div>
    </form>
  );
}
