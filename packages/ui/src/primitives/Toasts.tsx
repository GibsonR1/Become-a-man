"use client";

import { CircleAlert, CircleCheck, Info, Zap } from "lucide-react";
import { useTheme } from "next-themes";
import { toast, Toaster } from "sonner";
import { cn } from "../lib/cn";

const BASE =
  "flex w-[min(24rem,calc(100vw-2rem))] items-start gap-3 rounded-md border p-4 text-body shadow-popover data-[type]:font-normal";

/** The toast region. Render once in the root layout. */
export function Toasts() {
  const { resolvedTheme } = useTheme();
  return (
    <Toaster
      position="bottom-center"
      theme={resolvedTheme === "light" ? "light" : "dark"}
      containerAriaLabel="Notifications"
      gap={8}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast: BASE,
          title: "font-semibold",
          description: "text-body-sm text-text-muted",
          actionButton:
            "ml-auto inline-flex min-h-9 shrink-0 cursor-pointer items-center rounded-md bg-accent px-3 text-body-sm font-semibold text-on-accent",
          closeButton:
            "absolute -top-2 -right-2 inline-flex size-7 cursor-pointer items-center justify-center rounded-full border border-border bg-surface text-text-muted hover:text-text",
        },
      }}
    />
  );
}

export interface NotifyOptions {
  readonly description?: string;
  readonly action?: { readonly label: string; readonly onClick: () => void };
}

function options(tone: string, extra: NotifyOptions, persistent = false) {
  return {
    className: cn(BASE, tone),
    ...(extra.description ? { description: extra.description } : {}),
    ...(extra.action ? { action: extra.action } : {}),
    ...(persistent
      ? { duration: Number.POSITIVE_INFINITY, closeButton: true }
      : { duration: 5000 }),
  };
}

const ICON = "mt-0.5 size-5 shrink-0";

/** Show a toast. Errors stay until dismissed; the others close after 5 seconds. */
export const notify = {
  success(message: string, extra: NotifyOptions = {}) {
    return toast(message, {
      ...options("border-border bg-surface text-text", extra),
      icon: (
        <CircleCheck aria-hidden="true" className={cn(ICON, "text-success")} strokeWidth={1.75} />
      ),
    });
  },
  info(message: string, extra: NotifyOptions = {}) {
    return toast(message, {
      ...options("border-border bg-surface text-text", extra),
      icon: <Info aria-hidden="true" className={cn(ICON, "text-steel-text")} strokeWidth={1.75} />,
    });
  },
  error(message: string, extra: NotifyOptions = {}) {
    return toast(message, {
      ...options("border-2 border-danger bg-surface text-text", extra, true),
      icon: (
        <CircleAlert aria-hidden="true" className={cn(ICON, "text-danger")} strokeWidth={1.75} />
      ),
    });
  },
  /** XP earned, for example notify.xp(20, "Lesson complete"). Bronze, with a tabular number. */
  xp(amount: number, reason: string) {
    return toast(`+${String(amount)} XP`, {
      ...options("border-accent bg-accent text-on-accent", { description: reason }),
      classNames: { title: "numeric font-semibold", description: "text-body-sm text-on-accent" },
      icon: <Zap aria-hidden="true" className={ICON} strokeWidth={2} />,
    });
  },
  dismiss(id?: string | number) {
    toast.dismiss(id);
  },
};
