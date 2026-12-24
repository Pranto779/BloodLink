"use client";

import { useEffect, useRef } from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";

export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const pendingThemeRef = useRef<"light" | "dark" | null>(null);

  useEffect(() => {
    pendingThemeRef.current = null;
  }, [resolvedTheme]);

  const handleToggle = () => {
    const isDark =
      (pendingThemeRef.current ?? resolvedTheme) === "dark" ||
      (!(pendingThemeRef.current ?? resolvedTheme) &&
        typeof document !== "undefined" &&
        document.documentElement.classList.contains("dark"));

    const nextTheme = isDark ? "light" : "dark";
    pendingThemeRef.current = nextTheme;
    setTheme(nextTheme);
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label="Toggle light and dark theme"
      title="Toggle light and dark theme"
      className={cn(
        "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-600 transition-colors hover:bg-gray-50 hover:text-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2",
        className,
      )}
    >
      <Sun className="h-[18px] w-[18px] dark:hidden" aria-hidden="true" />
      <Moon className="hidden h-[18px] w-[18px] dark:block" aria-hidden="true" />
      <span className="sr-only">Toggle light and dark theme</span>
    </button>
  );
}
