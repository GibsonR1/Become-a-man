"use client";

import { CircleAlert } from "lucide-react";
import { useId, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { FormFieldContext } from "./form-field-context";
import { Label } from "./Label";

export interface FormFieldProps {
  readonly label: string;
  readonly hint?: string;
  /** The error message. When set, the control is marked invalid and described by it. */
  readonly error?: string | undefined;
  readonly required?: boolean;
  /** Stacked puts the label above the control; inline puts it beside (checkboxes, switches). */
  readonly layout?: "stacked" | "inline";
  /** Overrides the generated control id. */
  readonly id?: string;
  /** Render the label as a caption for a group (radio groups, rating scales) instead of a <label>. */
  readonly asGroupLabel?: boolean;
  readonly className?: string;
  readonly children: ReactNode;
}

/**
 * Label, control, hint and error, wired for assistive technology: the label names the control,
 * the hint and error describe it, and the error is announced when it appears.
 */
export function FormField({
  label,
  hint,
  error,
  required = false,
  layout = "stacked",
  id,
  asGroupLabel = false,
  className,
  children,
}: FormFieldProps) {
  const generated = useId();
  const controlId = id ?? `${generated}-control`;
  const labelId = `${generated}-label`;
  const hintId = hint ? `${generated}-hint` : undefined;
  const errorId = `${generated}-error`;
  const invalid = Boolean(error);

  const labelNode = asGroupLabel ? (
    <span id={labelId} className="text-body font-semibold text-text">
      {label}
      {required ? (
        <>
          {" "}
          <span className="font-normal text-text-muted">(required)</span>
        </>
      ) : null}
    </span>
  ) : (
    <Label id={labelId} htmlFor={controlId} required={required}>
      {label}
    </Label>
  );

  return (
    <FormFieldContext value={{ controlId, labelId, hintId, errorId, invalid, required }}>
      <div className={cn("flex flex-col", className)} data-invalid={invalid || undefined}>
        <div
          className={
            layout === "inline"
              ? "flex flex-row-reverse items-start justify-end gap-3"
              : "flex flex-col gap-1.5"
          }
        >
          <div className={cn("flex flex-col gap-1", layout === "inline" && "pt-0.5")}>
            {labelNode}
            {hint ? (
              <p id={hintId} className="text-body-sm text-text-muted">
                {hint}
              </p>
            ) : null}
          </div>
          <div className={layout === "inline" ? "shrink-0" : undefined}>{children}</div>
        </div>
        {/* Always in the accessibility tree (never display:none) so the error is announced when it appears. */}
        <p
          id={errorId}
          aria-live="polite"
          className="mt-1.5 flex items-start gap-1.5 text-body-sm text-danger empty:mt-0"
        >
          {error ? (
            <>
              <CircleAlert
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0"
                strokeWidth={1.75}
              />
              <span>{error}</span>
            </>
          ) : null}
        </p>
      </div>
    </FormFieldContext>
  );
}
