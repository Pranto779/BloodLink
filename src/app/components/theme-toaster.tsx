"use client";

import { useTheme } from "next-themes";
import { Toaster } from "sonner";

export function ThemeToaster() {
  const { resolvedTheme } = useTheme();

  return (
    <Toaster
      position="top-right"
      richColors
      closeButton
      visibleToasts={4}
      gap={12}
      duration={3000}
      offset={{ top: 88, right: 20 }}
      mobileOffset={{ top: 78, right: 16, left: 16, bottom: 16 }}
      theme={resolvedTheme === "dark" ? "dark" : "light"}
    />
  );
}
