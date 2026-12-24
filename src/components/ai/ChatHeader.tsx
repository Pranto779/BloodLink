"use client";

import { Bot, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ChatHeaderProps {
  onClear: () => void;
  onClose?: () => void;
  canClear?: boolean;
}

export function ChatHeader({
  onClear,
  onClose,
  canClear = false,
}: ChatHeaderProps) {
  return (
    <div className="flex shrink-0 items-center justify-between gap-2 bg-gradient-to-r from-[#DC2626] to-[#B91C1C] px-2.5 py-2 text-white">
      <div className="flex min-w-0 items-center gap-2">
        <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-white/35 bg-white/15 text-white">
          <Bot className="h-4 w-4" />
          <span className="absolute -right-0.5 -bottom-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#B91C1C] bg-emerald-400" />
        </div>

        <div className="min-w-0">
          <h2 className="truncate text-[13px] font-bold leading-tight text-white">
            BloodLink AI
          </h2>
          <p className="flex items-center gap-1 text-[10px] leading-tight text-white/85">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Online Now
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-0.5">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onClear}
          disabled={!canClear}
          className="h-7 w-7 text-white hover:bg-white/15 hover:text-white disabled:opacity-40"
          aria-label="Clear chat"
          title="Clear chat"
        >
          <Trash2 className="h-3 w-3" />
        </Button>

        {onClose && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="h-7 w-7 text-white hover:bg-white/15 hover:text-white"
            aria-label="Close AI assistant"
            title="Close"
          >
            <X className="h-3.5 w-3.5" />
          </Button>
        )}
      </div>
    </div>
  );
}
