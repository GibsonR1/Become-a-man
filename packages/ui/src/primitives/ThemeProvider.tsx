"use client";

import { DEFAULT_THEME, THEME_STORAGE_KEY, THEMES } from "@bam/core";
import { ThemeProvider as NextThemesProvider, useTheme } from "next-themes";
import { useEffect, type ReactNode } from "react";
import { color } from "../tokens/tokens";

/** Keeps <meta name="theme-color"> (browser chrome on phones) in step with the chosen theme. */
function ThemeColorSync() {
  const { resolvedTheme } = useTheme();
  useEffect(() => {
    if (resolvedTheme !== "dark" && resolvedTheme !== "light") return;
    for (const meta of document.querySelectorAll('meta[name="theme-color"]')) {
      meta.setAttribute("content", color[resolvedTheme].bg);
    }
  }, [resolvedTheme]);
  return null;
}

export interface ThemeProviderProps {
  readonly children: ReactNode;
}

/**
 * Dark first: every visitor starts in dark, and the system setting is ignored on purpose
 * (a brand rule). A member's choice is remembered under THEME_STORAGE_KEY, and a blocking
 * script applies it before first paint, so there is no flash of the wrong theme.
 */
export function ThemeProvider({ children }: ThemeProviderProps) {
  return (
    <NextThemesProvider
      attribute="data-theme"
      themes={[...THEMES]}
      defaultTheme={DEFAULT_THEME}
      enableSystem={false}
      storageKey={THEME_STORAGE_KEY}
      disableTransitionOnChange
    >
      <ThemeColorSync />
      {children}
    </NextThemesProvider>
  );
}
