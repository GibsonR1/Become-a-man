"use client";

import { SendHorizontal } from "lucide-react";
import { useId, useState, type KeyboardEvent } from "react";
import { cn } from "../lib/cn";
import { IconButton } from "../primitives/IconButton";
import { Textarea } from "../primitives/Textarea";

export interface ComposerProps {
  /** Sends the trimmed message. While its promise is pending, the composer is busy. */
  readonly onSend: (message: string) => unknown;
  /** Why the member can't send (for example the monthly limit). Replaces the field's help. */
  readonly disabledReason?: string;
  /** Messages left, for example { count: 12, period: "this month" }. */
  readonly remaining?: { readonly count: number; readonly period: string };
  readonly placeholder?: string;
  readonly label?: string;
  readonly className?: string;
}

/** The chat input: grows as he types, Enter sends, Shift+Enter adds a line. */
export function Composer({
  onSend,
  disabledReason,
  remaining,
  placeholder = "Ask your coach anything",
  label = "Message your coach",
  className,
}: ComposerProps) {
  const [value, setValue] = useState("");
  const [sending, setSending] = useState(false);
  const helpId = useId();
  const disabled = disabledReason !== undefined;
  const canSend = !disabled && !sending && value.trim().length > 0;

  async function send() {
    if (!canSend) return;
    const message = value.trim();
    setSending(true);
    try {
      await onSend(message);
      setValue("");
    } finally {
      setSending(false);
    }
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      void send();
    }
  }

  const help =
    disabledReason ??
    (remaining
      ? `${String(remaining.count)} ${remaining.count === 1 ? "message" : "messages"} left ${remaining.period}`
      : "Enter to send, Shift+Enter for a new line");

  return (
    <form
      className={cn("flex flex-col gap-1.5", className)}
      onSubmit={(event) => {
        event.preventDefault();
        void send();
      }}
    >
      <div className="flex items-end gap-2">
        <Textarea
          aria-label={label}
          aria-describedby={helpId}
          aria-disabled={disabled || undefined}
          readOnly={disabled}
          placeholder={disabled ? "" : placeholder}
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
          }}
          onKeyDown={onKeyDown}
          autoGrow
          rows={1}
          className="flex-1"
          textareaClassName="max-h-48"
          enterKeyHint="send"
        />
        <IconButton
          type="submit"
          label="Send"
          icon={<SendHorizontal />}
          variant="primary"
          disabled={!canSend}
          loading={sending}
        />
      </div>
      <p
        id={helpId}
        className={cn("text-body-sm", disabled ? "font-semibold text-warning" : "text-text-muted")}
      >
        {help}
      </p>
    </form>
  );
}
