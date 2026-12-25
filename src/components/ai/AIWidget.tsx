"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { AIChatbot } from "@/components/ai/AIChatbot";
import { BloodLinkAIIcon } from "@/components/ai/BloodLinkAIIcon";

export function AIWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const scrollYRef = useRef<number | null>(null);

  const rememberScroll = () => {
    if (typeof window !== "undefined") {
      scrollYRef.current = window.scrollY;
    }
  };

  const handleToggle = (event: React.MouseEvent<HTMLButtonElement>) => {
    // Pointer clicks already captured the pre-click position on pointerdown;
    // keyboard/programmatic clicks (detail === 0) capture it here.
    if (event.detail === 0 || scrollYRef.current === null) {
      rememberScroll();
    }
    setOpen((prev) => !prev);
  };

  // The widget sits at the end of the document, right above the footer.
  // Restore the scroll position in case the browser tries to scroll the
  // focused floating button (or the newly opened panel) into view.
  useLayoutEffect(() => {
    const savedY = scrollYRef.current;
    if (savedY === null) return;
    scrollYRef.current = null;

    const restore = () => {
      if (Math.abs(window.scrollY - savedY) > 1) {
        window.scrollTo({ top: savedY, left: window.scrollX, behavior: "instant" });
      }
    };

    restore();
    const frame = window.requestAnimationFrame(restore);
    return () => window.cancelAnimationFrame(frame);
  }, [open]);

  // The dedicated assistant page already shows the full chat.
  if (pathname === "/ai-assistant") return null;

  return (
    <>
      {open && (
        <div className="fixed right-2 bottom-[4.5rem] z-[95] h-[min(440px,calc(100vh-5.75rem))] w-[calc(100vw-1rem)] max-w-[320px] overflow-hidden rounded-3xl border border-red-100/80 bg-white shadow-[0_2px_4px_rgba(24,24,27,0.04),0_28px_60px_-24px_rgba(127,29,29,0.45)] sm:right-4 dark:border-red-900/50 dark:bg-card dark:shadow-black/50">
          <AIChatbot
            compact
            className="h-full min-w-0 rounded-3xl border-0 shadow-none"
            onClose={() => setOpen(false)}
          />
        </div>
      )}

      <button
        type="button"
        onPointerDown={rememberScroll}
        onMouseDown={(event) => {
          event.preventDefault();
        }}
        onClick={handleToggle}
        aria-label={open ? "Close AI assistant" : "Open AI assistant"}
        title={open ? "Close AI assistant" : "Ask AI Assistant"}
        className="group fixed right-4 bottom-4 z-[95] flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-gradient-to-br from-[#DC2626] to-[#B91C1C] text-white shadow-[0_10px_30px_-8px_rgba(220,38,38,0.65)] ring-4 ring-white/80 transition-all hover:-translate-y-1 hover:shadow-[0_16px_36px_-10px_rgba(220,38,38,0.75)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 dark:ring-[#18181B]/80"
      >
        {open ? (
          <X className="relative z-10 h-[19px] w-[19px]" />
        ) : (
          <BloodLinkAIIcon className="relative z-10 h-[26px] w-[26px] drop-shadow-[0_2px_4px_rgba(127,29,29,0.35)] transition-transform duration-300 group-hover:-rotate-3 group-hover:scale-110" />
        )}
        {!open && (
          <>
            <span
              className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.28),transparent_55%)]"
              aria-hidden="true"
            />
            <span className="absolute -top-0.5 -right-0.5 z-10 h-3 w-3 rounded-full border-2 border-white bg-[#16A34A] dark:border-[#18181B]" />
          </>
        )}
      </button>
    </>
  );
}
