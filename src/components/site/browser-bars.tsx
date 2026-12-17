"use client";

import { useTheme } from "next-themes";
import { useEffect } from "react";
import { THEME_COLOR } from "@/lib/theme";

/** The theme-color tags follow the system. This makes them follow the footer's switch too. */
export function BrowserBars() {
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    if (!resolvedTheme) return;
    const color = THEME_COLOR[resolvedTheme === "dark" ? 1 : 0].color;
    document.querySelectorAll('meta[name="theme-color"]').forEach((tag) => tag.setAttribute("content", color));
  }, [resolvedTheme]);

  return null;
}
