"use client";

import { useTheme } from "next-themes";
import { Toaster } from "sonner";
import {
  CircleCheckIcon,
  InfoIcon,
  OctagonXIcon,
  TriangleAlertIcon,
  XIcon,
} from "lucide-react";

export function ThemeToaster() {
  const { resolvedTheme } = useTheme();

  return (
    <Toaster
      position="top-right"
      richColors
      closeButton
      visibleToasts={4}
      gap={14}
      duration={4200}
      offset={{ top: 92, right: 24 }}
      mobileOffset={{ top: 82, right: 16, left: 16, bottom: 18 }}
      theme={resolvedTheme === "dark" ? "dark" : "light"}
      icons={{
        success: <CircleCheckIcon aria-hidden="true" />,
        error: <OctagonXIcon aria-hidden="true" />,
        warning: <TriangleAlertIcon aria-hidden="true" />,
        info: <InfoIcon aria-hidden="true" />,
        close: <XIcon aria-hidden="true" />,
      }}
    />
  );
}
