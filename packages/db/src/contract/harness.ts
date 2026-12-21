import { expect } from "vitest";
import { DataError, type DataErrorCode } from "../errors";
import type { DataSource } from "../repositories";

/** What each contract suite needs: a fresh data source and three members. */
export interface ContractFixture {
  readonly ds: DataSource;
  /** A Core member with seeded data. */
  readonly userA: string;
  /** A different member (Pro) whose data A must never reach. */
  readonly userB: string;
  /** An admin. */
  readonly adminId: string;
  /** A day to write against, in A's time zone. */
  readonly today: string;
}

export type MakeFixture = () => Promise<ContractFixture>;

/** Asserts that `promise` rejects with a DataError of `code`. */
export async function rejectsWith(promise: Promise<unknown>, code: DataErrorCode): Promise<void> {
  const error: unknown = await promise.then(
    () => null,
    (reason: unknown) => reason,
  );
  expect(error, `expected DataError(${code})`).toBeInstanceOf(DataError);
  expect((error as DataError).code).toBe(code);
}

export function isSortedBy<T>(
  rows: readonly T[],
  key: (row: T) => string | number,
  direction: "asc" | "desc",
): boolean {
  for (let i = 1; i < rows.length; i += 1) {
    const a = key(rows[i - 1] as T);
    const b = key(rows[i] as T);
    if (direction === "asc" ? a > b : a < b) return false;
  }
  return true;
}

/**
 * Deliberately bad input for validation tests: the repository must reject it at runtime,
 * whatever its type says.
 */
// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- the caller names the type the bad input poses as
export function unchecked<T>(value: unknown): T {
  return value as T;
}
