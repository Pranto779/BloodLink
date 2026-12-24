"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

type LiveClockVariant = "brand" | "inline" | "pill";

interface LiveClockProps {
  variant?: LiveClockVariant;
  className?: string;
}

const dayMonthFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
});

const yearFormatter = new Intl.DateTimeFormat("en-GB", {
  year: "numeric",
});

const fullDateFormatter = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "2-digit",
  month: "short",
  year: "numeric",
});

const timeFormatter = new Intl.DateTimeFormat("en-US", {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: true,
});

function useCurrentTime() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const update = () => setNow(new Date());

    update();

    const interval = window.setInterval(update, 1000);

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        update();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  return now;
}

function LiveDot({ compact = false }: { compact?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative flex shrink-0",
        compact ? "h-1.5 w-1.5" : "h-2 w-2",
      )}
    >
      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#DC2626]/35 [animation-duration:2s] motion-reduce:animate-none" />
      <span className="relative inline-flex h-full w-full rounded-full bg-[#DC2626]" />
    </span>
  );
}

export function LiveClock({
  variant = "inline",
  className,
}: LiveClockProps) {
  const now = useCurrentTime();
  const isReady = now !== null;

  const dayMonth = now ? dayMonthFormatter.format(now) : "-- ---";
  const year = now ? yearFormatter.format(now) : "----";
  const time = now ? timeFormatter.format(now) : "--:--:-- --";
  const fullDate = now ? fullDateFormatter.format(now) : "---, -- --- ----";
  const dateTime = now?.toISOString();

  if (variant === "pill") {
    const label = isReady
      ? `${fullDate}, ${time} local time`
      : "Loading live date and time";

    return (
      <span
        role="timer"
        aria-label={label}
        title={label}
        className={cn(
          "inline-flex h-9 shrink-0 items-center gap-2 rounded-full border border-border/70 bg-card/80 px-3 font-mono text-[10px] font-semibold tracking-tight text-zinc-500 shadow-xs backdrop-blur-sm dark:bg-zinc-900/70 dark:text-zinc-400",
          className,
        )}
      >
        <LiveDot />
        <time dateTime={dateTime} className="whitespace-nowrap">
          {fullDate}
        </time>
        <span aria-hidden="true" className="h-3 w-px bg-border" />
        <time
          dateTime={dateTime}
          className="whitespace-nowrap tabular-nums text-zinc-900 dark:text-white"
        >
          {time}
        </time>
      </span>
    );
  }

  const isBrand = variant === "brand";
  const label = isReady
    ? `${fullDate}, ${time} local time`
    : "Loading live date and time";

  return (
    <span
      role="timer"
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex items-center whitespace-nowrap font-mono font-semibold leading-none tracking-tight text-zinc-500 dark:text-zinc-400",
        isBrand ? "gap-1 text-[9px]" : "gap-1.5 text-[10px]",
        className,
      )}
    >
      <LiveDot compact />
      <time dateTime={dateTime} className="whitespace-nowrap">
        {dayMonth}
      </time>
      <time
        dateTime={dateTime}
        className="hidden whitespace-nowrap min-[360px]:inline"
      >
        {year}
      </time>
      <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-600">
        ·
      </span>
      <time
        dateTime={dateTime}
        className="whitespace-nowrap tabular-nums text-zinc-800 dark:text-zinc-200"
      >
        {time}
      </time>
    </span>
  );
}
