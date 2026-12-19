"use client";

import { Avatar as AvatarPrimitive } from "radix-ui";
import { cn } from "../lib/cn";

const SIZE = {
  xs: "size-6 text-caption",
  sm: "size-8 text-caption",
  md: "size-10 text-body-sm",
  lg: "size-14 text-body-lg",
  xl: "size-20 text-h3",
} as const;

const RING = {
  accent: "ring-accent",
  steel: "ring-steel",
  success: "ring-success",
  warning: "ring-warning",
  "accent-text": "ring-accent-text",
} as const;

export interface AvatarProps {
  /** The member's name: the image's alt text and the source of the initials. */
  readonly name: string;
  readonly src?: string | null;
  readonly size?: keyof typeof SIZE;
  /** A ring in a rank's colour (ranks map to tones in Part 06). */
  readonly ring?: keyof typeof RING;
  /** Next to the member's visible name the avatar repeats it, so hide it from screen readers. */
  readonly decorative?: boolean;
  readonly className?: string;
}

/** Up to two initials: first letters of the first and last words. */
export function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const first = words[0]?.[0] ?? "";
  const last = words.length > 1 ? (words.at(-1)?.[0] ?? "") : "";
  return (first + last).toUpperCase();
}

/** A member's photo, or their initials while it loads or if there is none. */
export function Avatar({
  name,
  src,
  size = "md",
  ring,
  decorative = false,
  className,
}: AvatarProps) {
  return (
    <AvatarPrimitive.Root
      className={cn(
        "relative inline-flex shrink-0 overflow-hidden rounded-full bg-surface-raised",
        SIZE[size],
        ring && ["ring-2 ring-offset-2 ring-offset-bg", RING[ring]],
        className,
      )}
      {...(decorative ? { "aria-hidden": true } : { role: "img", "aria-label": name })}
    >
      {src ? <AvatarPrimitive.Image src={src} alt="" className="size-full object-cover" /> : null}
      <AvatarPrimitive.Fallback
        // With a photo, wait briefly so a fast image does not flash initials; without one, show them at once.
        {...(src ? { delayMs: 400 } : {})}
        className="flex size-full items-center justify-center font-semibold text-text-muted"
      >
        {initialsOf(name)}
      </AvatarPrimitive.Fallback>
    </AvatarPrimitive.Root>
  );
}
