"use client";

import { createContext, useContext } from "react";

export interface FormFieldContextValue {
  readonly controlId: string;
  readonly labelId: string;
  readonly hintId: string | undefined;
  readonly errorId: string | undefined;
  readonly invalid: boolean;
  readonly required: boolean;
}

export const FormFieldContext = createContext<FormFieldContextValue | null>(null);

export interface FieldControlProps {
  id?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
  "aria-required"?: boolean;
}

/**
 * The ARIA wiring a control inside a FormField needs: its id (matching the label), the hint
 * and error it is described by, and its invalid and required state. Props passed directly to
 * the control win over the field's.
 */
export interface FieldControlInput {
  readonly id?: string | undefined;
  readonly "aria-describedby"?: string | undefined;
  readonly "aria-invalid"?: boolean | undefined;
  readonly "aria-required"?: boolean | undefined;
  readonly invalid?: boolean | undefined;
}

export function useFieldControl(own: FieldControlInput = {}): FieldControlProps {
  const field = useContext(FormFieldContext);
  const invalid = own.invalid ?? own["aria-invalid"] ?? field?.invalid ?? false;
  const describedBy = [
    field?.hintId,
    field?.invalid ? field.errorId : undefined,
    own["aria-describedby"],
  ]
    .filter(Boolean)
    .join(" ");
  const props: FieldControlProps = {};
  const id = own.id ?? field?.controlId;
  if (id) props.id = id;
  if (describedBy) props["aria-describedby"] = describedBy;
  if (invalid) props["aria-invalid"] = true;
  if (own["aria-required"] ?? field?.required) props["aria-required"] = true;
  return props;
}

/** The label's id, for controls named with aria-labelledby (radio groups, sliders, rating scales). */
export function useFieldLabelId(): string | undefined {
  return useContext(FormFieldContext)?.labelId;
}
