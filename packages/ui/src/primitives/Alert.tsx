"use client";

import { CircleAlert, CircleCheck, Info, LifeBuoy, TriangleAlert, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { cn } from "../lib/cn";

export type AlertTone = "info" | "success" | "warning" | "danger" | "crisis";

const TONE: Record<AlertTone, { box: string; icon: typeof Info; iconClass: string }> = {
  info: { box: "border-border bg-surface", icon: Info, iconClass: "text-steel-text" },
  success: { box: "border-border bg-surface", icon: CircleCheck, iconClass: "text-success" },
  warning: { box: "border-warning bg-surface", icon: TriangleAlert, iconClass: "text-warning" },
  danger: { box: "border-danger bg-surface", icon: CircleAlert, iconClass: "text-danger" },
  // High contrast, no motion, never dismissible (docs/BUILD_PLAN.md: crisis resources).
  crisis: {
    box: "border-2 border-text bg-text text-bg [&_a]:font-semibold [&_a]:text-bg [&_a]:underline",
    icon: LifeBuoy,
    iconClass: "text-bg",
  },
};

export interface AlertProps {
  readonly tone?: AlertTone;
  readonly title: string;
  readonly children?: ReactNode;
  /** Shows a dismiss button. Ignored for the crisis tone, which always stays. */
  readonly dismissible?: boolean;
  readonly onDismiss?: () => void;
  /** Actions such as a link or button. */
  readonly actions?: ReactNode;
  /** Announce it when it appears. Always on for crisis. */
  readonly live?: boolean;
  readonly className?: string;
}

/** An inline message. Crisis is for safety resources: it is high-contrast, still and cannot be dismissed. */
export function Alert({
  tone = "info",
  title,
  children,
  dismissible = false,
  onDismiss,
  actions,
  live = false,
  className,
}: AlertProps) {
  const [open, setOpen] = useState(true);
  if (!open) return null;
  const { box, icon: Icon, iconClass } = TONE[tone];
  const isCrisis = tone === "crisis";
  const canDismiss = dismissible && !isCrisis;
  return (
    <div
      role={isCrisis || live ? "alert" : undefined}
      data-tone={tone}
      className={cn(
        "relative flex gap-3 rounded-md border p-4",
        box,
        isCrisis ? "text-bg" : "text-text",
        className,
      )}
    >
      <Icon
        aria-hidden="true"
        className={cn("mt-0.5 size-5 shrink-0", iconClass)}
        strokeWidth={isCrisis ? 2 : 1.75}
      />
      <div className={cn("flex min-w-0 flex-col gap-1", canDismiss && "pr-10")}>
        <p className="font-semibold">{title}</p>
        {children ? (
          <div className={isCrisis ? "text-bg" : "text-text-muted"}>{children}</div>
        ) : null}
        {actions ? <div className="mt-2 flex flex-wrap gap-3">{actions}</div> : null}
      </div>
      {canDismiss ? (
        <button
          type="button"
          aria-label={`Dismiss: ${title}`}
          onClick={() => {
            setOpen(false);
            onDismiss?.();
          }}
          className="absolute top-1 right-1 inline-flex size-11 cursor-pointer items-center justify-center rounded-md text-text-muted hover:bg-surface-raised hover:text-text"
        >
          <X aria-hidden="true" className="size-5" strokeWidth={1.75} />
        </button>
      ) : null}
    </div>
  );
}
