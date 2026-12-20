/** The result every server action returns; actions never throw to the client (BUILD_PLAN §9). */
export type ActionErrorCode =
  | "invalid"
  | "unauthenticated"
  | "forbidden"
  | "not_found"
  | "conflict"
  | "limit_reached"
  | "unavailable";

export interface ActionError {
  readonly code: ActionErrorCode;
  /** Plain words for the member: what happened and what to do. */
  readonly message: string;
  /** Per-field messages for forms, keyed by field name. */
  readonly fieldErrors?: Readonly<Record<string, string>>;
}

export type ActionResult<T> =
  { readonly ok: true; readonly data: T } | { readonly ok: false; readonly error: ActionError };

export function ok<T>(data: T): ActionResult<T> {
  return { ok: true, data };
}

export function fail<T = never>(
  code: ActionErrorCode,
  message: string,
  fieldErrors?: Readonly<Record<string, string>>,
): ActionResult<T> {
  return { ok: false, error: fieldErrors ? { code, message, fieldErrors } : { code, message } };
}

/** Turns Zod issues into one message per field (the first issue wins). */
export function fieldErrorsFrom(
  issues: readonly { readonly path: readonly PropertyKey[]; readonly message: string }[],
): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of issues) {
    const key = issue.path.map(String).join(".") || "_form";
    errors[key] ??= issue.message;
  }
  return errors;
}
