"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { cn } from "../lib/cn";

const subscribeNothing = () => () => undefined;

/** False during server rendering and hydration, true once running in the browser. */
function useIsClient(): boolean {
  return useSyncExternalStore(
    subscribeNothing,
    () => true,
    () => false,
  );
}

export interface ThemeToggleProps {
  readonly className?: string;
}

/** Switches between the dark and light themes. The label names the theme it switches to. */
export function ThemeToggle({ className }: ThemeToggleProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const isClient = useIsClient();
  // The stored theme is only known in the browser; until then the button has a neutral name.
  const next = resolvedTheme === "light" ? "dark" : "light";
  const label = isClient ? `Switch to ${next} theme` : "Switch theme";

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={() => {
        setTheme(next);
      }}
      className={cn(
        "inline-flex size-11 items-center justify-center rounded-md border border-border-input bg-surface text-text",
        // Only the fill animates: the focus ring must appear at once, not fade in.
        "transition-[background-color,border-color] duration-(--duration-fast) ease-standard hover:bg-surface-raised",
        className,
      )}
    >
      {/* Both icons are rendered and CSS shows the right one, so server and browser markup match. */}
      <Sun aria-hidden="true" className="size-5 light:hidden" strokeWidth={1.75} />
      <Moon aria-hidden="true" className="hidden size-5 light:block" strokeWidth={1.75} />
    </button>
  );
}
