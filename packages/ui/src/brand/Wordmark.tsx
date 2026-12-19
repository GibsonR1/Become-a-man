import { cn } from "../lib/cn";
import { Emblem } from "./Emblem";

export interface WordmarkProps {
  /** Emblem width in px; the text scales with it. */
  readonly size?: number;
  readonly className?: string;
}

/** The emblem beside "BECOME-A-MAN" in the display face. The text names the brand. */
export function Wordmark({ size = 32, className }: WordmarkProps) {
  return (
    <span
      className={cn(
        "inline-flex max-w-full flex-wrap items-center gap-2 font-display tracking-[0.02em] text-text uppercase",
        className,
      )}
      // The text grows with the emblem but never past 9vw, so big lockups still fit a phone.
      style={{ fontSize: `min(${String(Math.max(14, Math.round(size * 0.6)))}px, 9vw)` }}
      translate="no"
    >
      <Emblem size={size} />
      <span className="leading-none font-semibold">Become-A-Man</span>
    </span>
  );
}
