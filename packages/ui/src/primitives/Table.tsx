"use client";

import { MoveRight } from "lucide-react";
import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "../lib/cn";

export interface TableProps extends ComponentProps<"table"> {
  /** Describes the table; also its accessible name. */
  readonly caption?: ReactNode;
  readonly hideCaption?: boolean;
  readonly density?: "compact" | "comfortable";
}

/**
 * A semantic table. On small screens it scrolls sideways inside its own box (never the page),
 * the box is focusable so keyboard users can scroll it, and a hint shows when there is more.
 */
export function Table({
  caption,
  hideCaption = false,
  density = "comfortable",
  className,
  children,
  ...props
}: TableProps) {
  const box = useRef<HTMLDivElement>(null);
  const [overflows, setOverflows] = useState(false);

  useEffect(() => {
    const node = box.current;
    if (!node) return;
    const check = () => {
      setOverflows(node.scrollWidth > node.clientWidth + 1);
    };
    check();
    const observer = new ResizeObserver(check);
    observer.observe(node);
    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <div className="flex w-full flex-col gap-1">
      <div
        ref={box}
        className="relative w-full overflow-x-auto rounded-md border border-border"
        tabIndex={0}
        role="region"
        aria-label={typeof caption === "string" ? caption : "Table"}
      >
        <table
          data-density={density}
          className={cn(
            "w-full border-collapse text-left text-body",
            "[&_td]:border-t [&_td]:border-border [&_th]:font-semibold [&_th]:whitespace-nowrap [&_th]:text-text-muted",
            density === "compact"
              ? "[&_td]:px-3 [&_td]:py-2 [&_th]:px-3 [&_th]:py-2"
              : "[&_td]:px-4 [&_td]:py-3 [&_th]:px-4 [&_th]:py-3",
            className,
          )}
          {...props}
        >
          {caption ? (
            <caption
              className={hideCaption ? "sr-only" : "px-4 pt-3 text-left font-semibold text-text"}
            >
              {caption}
            </caption>
          ) : null}
          {children}
        </table>
      </div>
      {overflows ? (
        <p
          className="flex items-center gap-1 self-end text-caption text-text-muted"
          aria-hidden="true"
        >
          Scroll sideways for more <MoveRight className="size-4" strokeWidth={1.75} />
        </p>
      ) : null}
    </div>
  );
}
