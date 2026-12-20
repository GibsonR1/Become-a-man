"use client";

import { emailSchema } from "@bam/core";
import { MailCheck } from "lucide-react";
import { useState } from "react";
import { cn } from "../lib/cn";
import { Button } from "../primitives/Button";
import { Checkbox } from "../primitives/Checkbox";
import { FormField } from "../primitives/FormField";
import { Input } from "../primitives/Input";

export interface EmailCaptureData {
  readonly email: string;
  /** Opted in to the weekly letter (separate from the thing he asked for). */
  readonly consent: boolean;
  /** Where the form sits, for analytics and the list, for example "waitlist". */
  readonly source: string;
}

export type EmailCaptureResult =
  { readonly ok: true } | { readonly ok: false; readonly message: string };

export interface EmailCaptureFormProps {
  readonly source: string;
  readonly ctaLabel: string;
  readonly onSubmit: (data: EmailCaptureData) => Promise<EmailCaptureResult>;
  readonly title?: string;
  readonly description?: string;
  readonly className?: string;
}

const SUCCESS = "Check your inbox.";

/** Email, an optional consent box and submit, with validation, loading, success and error. */
export function EmailCaptureForm({
  source,
  ctaLabel,
  onSubmit,
  title,
  description,
  className,
}: EmailCaptureFormProps) {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [fieldError, setFieldError] = useState<string>();
  const [state, setState] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function submit() {
    if (state === "submitting") return;
    const parsed = emailSchema.safeParse(email);
    if (!parsed.success) {
      setFieldError(parsed.error.issues[0]?.message ?? "Enter a valid email address.");
      return;
    }
    setFieldError(undefined);
    setState("submitting");
    try {
      const result = await onSubmit({ email: parsed.data, consent, source });
      if (result.ok) {
        setState("success");
        setMessage(SUCCESS);
      } else {
        setState("error");
        setMessage(result.message);
      }
    } catch {
      setState("error");
      setMessage("We couldn't save that. Check your connection and try again.");
    }
  }

  return (
    <div className={cn("flex max-w-md flex-col gap-4", className)}>
      {title ? <h3 className="text-h3">{title}</h3> : null}
      {description ? <p className="text-text-muted">{description}</p> : null}
      {state === "success" ? null : (
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            void submit();
          }}
          className="flex flex-col gap-4"
        >
          <FormField label="Email" error={fieldError} required>
            <Input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
              }}
            />
          </FormField>
          <FormField label="Send me the weekly letter. Unsubscribe any time." layout="inline">
            <Checkbox
              checked={consent}
              onCheckedChange={(checked) => {
                setConsent(checked === true);
              }}
            />
          </FormField>
          <Button type="submit" loading={state === "submitting"}>
            {ctaLabel}
          </Button>
        </form>
      )}
      <p
        role="status"
        className={cn(
          "flex items-center gap-2 text-body-sm font-semibold",
          state === "success" ? "text-success" : "text-danger",
          !message && "sr-only",
        )}
      >
        {state === "success" ? (
          <MailCheck aria-hidden="true" className="size-5" strokeWidth={2} />
        ) : null}
        {message}
      </p>
    </div>
  );
}
