import { Info, RotateCcw } from "lucide-react";
import { Emblem } from "../brand/Emblem";
import { cn } from "../lib/cn";
import { renderMarkdown } from "../lib/markdown";
import { Button } from "../primitives/Button";

export interface ChatBubbleProps {
  /** Who wrote it. */
  readonly author: "member" | "coach" | "system";
  /** Plain text with the safe markdown subset (bold, lists, links). HTML shows as text. */
  readonly content: string;
  /** The coach is still writing: a caret blinks at the end (static with reduced motion). */
  readonly streaming?: boolean;
  /** The reply failed. Shows the error and a Retry button. */
  readonly onRetry?: () => void;
  readonly error?: string;
  /** ISO time, shown as a short time. */
  readonly timestamp?: string;
  readonly className?: string;
}

const TIME = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "UTC",
});

const PROSE =
  "[&>*+*]:mt-2 [&_a]:text-accent-text [&_a]:underline [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5";

/**
 * A message in the coach chat. Member messages sit right on raised surface; the coach's
 * sit left with the emblem. System notices (for example "Limit reached") are centred.
 */
export function ChatBubble({
  author,
  content,
  streaming = false,
  onRetry,
  error,
  timestamp,
  className,
}: ChatBubbleProps) {
  if (author === "system") {
    return (
      <div
        className={cn(
          "mx-auto flex max-w-prose items-start gap-2 rounded-md border border-border px-3 py-2 text-body-sm text-text-muted",
          className,
        )}
      >
        <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" strokeWidth={2} />
        <div className={PROSE}>{renderMarkdown(content)}</div>
      </div>
    );
  }

  const coach = author === "coach";
  return (
    <div
      className={cn("flex gap-2", coach ? "justify-start" : "justify-end", className)}
      data-author={author}
    >
      {coach ? (
        <span className="mt-1 grid size-8 shrink-0 place-items-center rounded-full border border-border bg-surface">
          <Emblem size={20} />
        </span>
      ) : null}
      <div className={cn("flex max-w-[85%] flex-col gap-1 md:max-w-[70%]", !coach && "items-end")}>
        <span className="sr-only">{coach ? "Coach:" : "You:"}</span>
        {content || streaming ? (
          <div
            aria-busy={streaming || undefined}
            className={cn(
              "rounded-lg px-4 py-3 text-body",
              coach
                ? "rounded-tl-sm border border-border bg-surface"
                : "rounded-tr-sm bg-surface-raised",
              // The caret follows the last line of text instead of sitting below it.
              PROSE,
              streaming && "[&>p:last-of-type]:inline",
            )}
          >
            {renderMarkdown(content)}
            {streaming ? (
              <span
                aria-hidden="true"
                data-testid="chat-caret"
                className="ml-0.5 inline-block h-4 w-2 translate-y-0.5 bg-text motion-safe:animate-caret-blink motion-reduce:animate-none"
              />
            ) : null}
          </div>
        ) : null}
        {error ? (
          <div className="flex flex-wrap items-center gap-2 text-body-sm text-danger" role="alert">
            <span>{error}</span>
            {onRetry ? (
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<RotateCcw aria-hidden="true" />}
                onClick={onRetry}
              >
                Retry
              </Button>
            ) : null}
          </div>
        ) : timestamp ? (
          <time dateTime={timestamp} className="text-caption text-text-subtle">
            {TIME.format(new Date(timestamp))}
          </time>
        ) : null}
      </div>
    </div>
  );
}
