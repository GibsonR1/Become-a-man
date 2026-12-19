"use client";

import { CircleAlert, Eye, EyeOff, X } from "lucide-react";
import { useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { FIELD_BOX, FIELD_CONTROL } from "./field-styles";
import { useFieldControl } from "./form-field-context";

export type InputType = "text" | "email" | "password" | "number" | "search" | "tel" | "url";

export interface InputProps extends Omit<ComponentProps<"input">, "type" | "prefix"> {
  readonly type?: InputType;
  /** Marks the field invalid (aria-invalid, danger border, error icon). FormField sets this from its error. */
  readonly invalid?: boolean;
  /** Content before the text, for example a currency sign or an icon. */
  readonly prefix?: ReactNode;
  /** Content after the text, for example a unit. */
  readonly suffix?: ReactNode;
  /** Called after the search clear button empties the field. */
  readonly onClear?: () => void;
  readonly className?: string;
  readonly inputClassName?: string;
}

/** Sets an input's value so React's onChange fires (used by the search clear button). */
function setNativeValue(input: HTMLInputElement, value: string) {
  // The prototype's setter bypasses React's value tracking, so the input event is seen as a change.
  Reflect.set(HTMLInputElement.prototype, "value", value, input);
  input.dispatchEvent(new Event("input", { bubbles: true }));
}

/** A text field: text, email, password (with show/hide), number or search (with clear). */
export function Input({
  type = "text",
  invalid,
  prefix,
  suffix,
  onClear,
  className,
  inputClassName,
  id,
  "aria-describedby": describedBy,
  "aria-invalid": ariaInvalid,
  "aria-required": ariaRequired,
  onChange,
  ref,
  ...props
}: InputProps) {
  const field = useFieldControl({
    id,
    "aria-describedby": describedBy,
    "aria-invalid": ariaInvalid === true || ariaInvalid === "true" ? true : undefined,
    "aria-required": ariaRequired === true || ariaRequired === "true" ? true : undefined,
    invalid,
  });
  const [revealed, setRevealed] = useState(false);
  const innerRef = useRef<HTMLInputElement | null>(null);
  const [hasText, setHasText] = useState(
    () => String(props.value ?? props.defaultValue ?? "").length > 0,
  );
  const isInvalid = field["aria-invalid"] === true;
  const effectiveType = type === "password" && revealed ? "text" : type;

  return (
    <div className={cn(FIELD_BOX, "min-h-11 px-3", className)}>
      {prefix ? <span className="flex shrink-0 items-center text-text-muted">{prefix}</span> : null}
      <input
        ref={(node) => {
          innerRef.current = node;
          if (typeof ref === "function") ref(node);
          else if (ref) ref.current = node;
        }}
        type={effectiveType}
        className={cn(FIELD_CONTROL, "h-10", inputClassName)}
        onChange={(event) => {
          setHasText(event.target.value.length > 0);
          onChange?.(event);
        }}
        {...field}
        {...props}
      />
      {isInvalid ? (
        <CircleAlert
          aria-hidden="true"
          className="size-5 shrink-0 text-danger"
          strokeWidth={1.75}
        />
      ) : null}
      {type === "search" && hasText ? (
        <button
          type="button"
          aria-label="Clear search"
          className="-mr-2 inline-flex size-10 shrink-0 items-center justify-center rounded-sm text-text-muted hover:text-text"
          onClick={() => {
            if (innerRef.current) {
              setNativeValue(innerRef.current, "");
              innerRef.current.focus();
            }
            onClear?.();
          }}
        >
          <X aria-hidden="true" className="size-5" strokeWidth={1.75} />
        </button>
      ) : null}
      {type === "password" ? (
        <button
          type="button"
          aria-label={revealed ? "Hide password" : "Show password"}
          aria-pressed={revealed}
          className="-mr-2 inline-flex size-10 shrink-0 items-center justify-center rounded-sm text-text-muted hover:text-text"
          onClick={() => {
            setRevealed((value) => !value);
          }}
        >
          {revealed ? (
            <EyeOff aria-hidden="true" className="size-5" strokeWidth={1.75} />
          ) : (
            <Eye aria-hidden="true" className="size-5" strokeWidth={1.75} />
          )}
        </button>
      ) : null}
      {suffix ? <span className="flex shrink-0 items-center text-text-muted">{suffix}</span> : null}
    </div>
  );
}
