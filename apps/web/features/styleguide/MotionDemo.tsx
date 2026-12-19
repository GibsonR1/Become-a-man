"use client";

import { cn, useReducedMotion } from "@bam/ui";
import { useState } from "react";

/** Slides a block across with the standard easing. Stays still when reduced motion is on. */
export function MotionDemo() {
  const reduced = useReducedMotion();
  const [moved, setMoved] = useState(false);
  return (
    <div>
      <button
        type="button"
        onClick={() => {
          setMoved((value) => !value);
        }}
        className="inline-flex min-h-11 items-center rounded-md bg-accent px-4 font-semibold text-on-accent hover:bg-accent-hover"
      >
        {moved ? "Move back" : "Play the motion"}
      </button>
      <div className="mt-4 h-16 overflow-hidden rounded-md border border-border bg-surface p-2">
        <div
          data-testid="motion-demo-block"
          className={cn(
            "size-12 rounded-sm bg-accent transition-transform duration-(--duration-slow) ease-standard",
            moved && !reduced && "translate-x-40",
          )}
        />
      </div>
      <p className="mt-2 text-body-sm text-text-muted" aria-live="polite">
        {reduced
          ? "Reduced motion is on, so the block stays still."
          : "Slides over 320 ms with the standard easing."}
      </p>
    </div>
  );
}
