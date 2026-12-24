"use client";

import { Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BloodLinkAIIcon } from "@/components/ai/BloodLinkAIIcon";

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
    <div className="relative flex shrink-0 items-center justify-between gap-2 overflow-hidden border-b border-white/10 bg-gradient-to-r from-[#27272A] via-[#2A1A1C] to-[#4C171B] px-3 py-2.5 text-white">
      <div
        className="brand-grid pointer-events-none absolute inset-0 opacity-20"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -top-10 -right-8 h-24 w-24 rounded-full bg-[#DC2626]/25 blur-2xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute top-0 left-0 h-full w-1 bg-gradient-to-b from-[#DC2626] to-transparent"
        aria-hidden="true"
      />

      <div className="relative flex min-w-0 items-center gap-2.5">
        <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#DC2626] to-[#B91C1C] text-white shadow-md shadow-red-950/30 ring-1 ring-white/20">
          <BloodLinkAIIcon className="h-[23px] w-[23px] drop-shadow-[0_1px_2px_rgba(127,29,29,0.35)]" />
          <span className="absolute -right-0.5 -bottom-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#2A1A1C] bg-emerald-400" />
        </div>

        <div className="min-w-0">
          <h2 className="truncate text-[13px] leading-tight font-extrabold tracking-tight text-white">
            BloodLink AI
          </h2>
          <p className="flex items-center gap-1.5 text-[10px] leading-tight text-zinc-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Online Now
          </p>
        </div>
      </div>

      <div className="relative flex shrink-0 items-center gap-0.5">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onClear}
          disabled={!canClear}
          className="h-7 w-7 text-zinc-200 hover:bg-white/10 hover:text-white disabled:opacity-40"
          aria-label="Clear chat"
          title="Clear chat"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>

        {onClose && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="h-7 w-7 text-zinc-200 hover:bg-white/10 hover:text-white"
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
