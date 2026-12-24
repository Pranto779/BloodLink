"use client";

import { useEffect, useRef } from "react";
import { Loader2, SendHorizonal } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  loading?: boolean;
  disabled?: boolean;
}

export function ChatInput({
  value,
  onChange,
  onSend,
  loading = false,
  disabled = false,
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
      className="shrink-0 border-t border-border/80 bg-card px-2.5 py-2"
    >
      <div className="flex items-end gap-1.5">
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={handleKeyDown}
          rows={1}
          disabled={disabled}
          placeholder="Reply to BloodLink AI..."
          className="max-h-[72px] min-h-[32px] min-w-0 flex-1 resize-none bg-transparent px-1 py-1.5 text-xs text-zinc-900 outline-none placeholder:text-muted-foreground disabled:opacity-60 dark:text-zinc-100"
        />

        <Button
          type="submit"
          disabled={!canSend}
          size="icon"
          className="h-8 w-8 shrink-0 rounded-full bg-gradient-to-br from-[#DC2626] to-[#B91C1C] shadow-sm shadow-red-600/20 hover:opacity-95 disabled:from-red-300 disabled:to-red-300 disabled:opacity-60 dark:disabled:from-red-900 dark:disabled:to-red-900"
          aria-label="Send message"
        >
          {loading ? (
            <Loader2 className="h-3 w-3 animate-spin" />
          ) : (
            <SendHorizonal className="h-3 w-3" />
          )}
        </Button>
      </div>
    </form>
  );
}
