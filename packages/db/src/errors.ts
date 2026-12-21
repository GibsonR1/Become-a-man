/** Why a repository call failed (docs/BUILD_PLAN.md §8 point 2). */
export type DataErrorCode = "not_found" | "forbidden" | "conflict" | "invalid" | "unavailable";

export class DataError extends Error {
  readonly code: DataErrorCode;
  /** Per-field messages for `invalid`, keyed by field path. */
  readonly fieldErrors: Readonly<Record<string, string>> | undefined;

  constructor(
    code: DataErrorCode,
    message: string,
    fieldErrors?: Readonly<Record<string, string>>,
  ) {
    super(message);
    this.name = "DataError";
    this.code = code;
    this.fieldErrors = fieldErrors;
  }
}

export function isDataError(error: unknown): error is DataError {
  return error instanceof DataError;
}
