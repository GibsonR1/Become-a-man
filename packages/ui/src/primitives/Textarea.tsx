"use client";

import { useId, useLayoutEffect, useRef, useState, type ComponentProps } from "react";
import { cn } from "../lib/cn";
import { FIELD_BOX, FIELD_CONTROL } from "./field-styles";
import { useFieldControl } from "./form-field-context";

export interface TextareaProps extends ComponentProps<"textarea"> {
  readonly invalid?: boolean;
  /** Grows with its content instead of scrolling. */
  readonly autoGrow?: boolean;
  /** Shows "used / maxLength" and, at 90%, tells screen readers how many characters are left. */
  readonly showCount?: boolean;
  readonly textareaClassName?: string;
}

/** A multi-line text field. */
export function Textarea({
  invalid,
  autoGrow = false,
  showCount = false,
  maxLength,
  className,
  textareaClassName,
  id,
  "aria-describedby": describedBy,
  onChange,
  ref,
  rows = 4,
  ...props
}: TextareaProps) {
  const counterId = `${useId()}-count`;
  const field = useFieldControl({
    id,
    "aria-describedby":
      showCount && maxLength ? [describedBy, counterId].filter(Boolean).join(" ") : describedBy,
    invalid,
  });
  const innerRef = useRef<HTMLTextAreaElement | null>(null);
  const [length, setLength] = useState(
    () => String(props.value ?? props.defaultValue ?? "").length,
  );

  const grow = () => {
    const node = innerRef.current;
    if (!autoGrow || !node) return;
    node.style.height = "auto";
    node.style.height = `${String(node.scrollHeight)}px`;
  };
  useLayoutEffect(grow);

  const nearLimit = maxLength !== undefined && length >= maxLength * 0.9;
  const left = maxLength !== undefined ? maxLength - length : 0;

  return (
    <div className={cn("flex w-full flex-col gap-1", className)}>
      <div className={cn(FIELD_BOX, "items-stretch px-3 py-2")}>
        <textarea
          ref={(node) => {
            innerRef.current = node;
            if (typeof ref === "function") ref(node);
            else if (ref) ref.current = node;
          }}
          rows={rows}
          maxLength={maxLength}
          className={cn(
            FIELD_CONTROL,
            "resize-y",
            autoGrow && "resize-none overflow-hidden",
            textareaClassName,
          )}
          onChange={(event) => {
            setLength(event.target.value.length);
            grow();
            onChange?.(event);
          }}
          {...field}
          {...props}
        />
      </div>
      {showCount && maxLength !== undefined ? (
        <>
          <p
            id={counterId}
            className={cn(
              "self-end text-body-sm numeric",
              nearLimit ? "text-warning" : "text-text-muted",
            )}
          >
            {length} / {maxLength}
          </p>
          {/* Announced only near the limit, so typing is not interrupted on every key. */}
          <p className="sr-only" aria-live="polite">
            {nearLimit ? `${String(left)} characters left` : ""}
          </p>
        </>
      ) : null}
    </div>
  );
}
