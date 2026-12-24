"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { Bot, X } from "lucide-react";
import { AIChatbot } from "@/components/ai/AIChatbot";

export function AIWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // The dedicated assistant page already shows the full chat.
  if (pathname === "/ai-assistant") return null;

  return (
    <>
      {open && (
        <div className="fixed right-2 bottom-[4.5rem] z-[95] h-[min(440px,calc(100vh-5.75rem))] w-[calc(100vw-1rem)] max-w-[310px] overflow-hidden rounded-2xl border border-red-200/70 bg-card shadow-2xl shadow-red-950/15 sm:right-4 dark:border-red-900/50 dark:bg-card dark:shadow-black/40">
          <AIChatbot
            className="h-full min-w-0 rounded-2xl border-0 shadow-none"
            onClose={() => setOpen(false)}
          />
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? "Close AI assistant" : "Open AI assistant"}
        title={open ? "Close AI assistant" : "Ask AI Assistant"}
        className="fixed right-4 bottom-4 z-[95] flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#DC2626] to-[#B91C1C] text-white shadow-lg shadow-red-600/25 ring-4 ring-background/80 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-red-600/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2"
      >
        {open ? (
          <X className="h-[18px] w-[18px]" />
        ) : (
          <Bot className="h-[18px] w-[18px]" />
        )}
        {!open && (
          <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#16A34A] dark:border-zinc-900" />
        )}
      </button>
    </>
  );
}
