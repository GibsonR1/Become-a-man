import { fieldErrorsFrom } from "@bam/core";
import type { z } from "zod";
import { DataError } from "../errors";
import { stableId } from "./ids";
import type { MockStore } from "./store";
import type { PersonaKey } from "./seed/personas";

/** What every mock repository shares. */
export interface MockContext {
  readonly store: MockStore;
  /** The signed-in persona, or null when signed out. */
  readonly persona: PersonaKey | null;
  /** Delay between coach stream tokens, in ms (about 30; 0 in tests). */
  readonly tokenDelayMs: number;
}

/** Validates input with a core schema; throws `invalid` with field messages. */
export function parse<S extends z.ZodType>(schema: S, input: unknown): z.output<S> {
  const result = schema.safeParse(input);
  if (!result.success) {
    throw new DataError(
      "invalid",
      "Check the highlighted fields.",
      fieldErrorsFrom(result.error.issues),
    );
  }
  return result.data;
}

/** The row, if it exists and belongs to `userId`; otherwise not_found or forbidden. */
export function owned<T extends { readonly userId: string | null }>(
  row: T | undefined,
  userId: string,
  what: string,
): T {
  if (!row) throw new DataError("not_found", `That ${what} doesn't exist.`);
  if (row.userId !== userId) throw new DataError("forbidden", `That ${what} isn't yours.`);
  return row;
}

export function found<T>(row: T | undefined, what: string): T {
  if (row === undefined) throw new DataError("not_found", `That ${what} doesn't exist.`);
  return row;
}

/** A new, stable id for a row created after seeding. */
export function newId(store: MockStore, kind: string): string {
  store.sequence += 1;
  return stableId(`created:${kind}:${String(store.sequence)}`);
}

/** A timestamp for a write: the seed's "today", advanced one second per write, so it is stable. */
export function now(store: MockStore): string {
  return new Date(store.today.getTime() + store.sequence * 1000).toISOString();
}

export function replace<T>(rows: T[], row: T, next: T): T {
  const index = rows.indexOf(row);
  rows[index] = next;
  return next;
}

export function removeWhere<T>(rows: T[], predicate: (row: T) => boolean): number {
  let removed = 0;
  for (let index = rows.length - 1; index >= 0; index -= 1) {
    const row = rows[index];
    if (row !== undefined && predicate(row)) {
      rows.splice(index, 1);
      removed += 1;
    }
  }
  return removed;
}

/** Offset pagination with an opaque string cursor. */
export function paginate<T>(
  rows: readonly T[],
  cursor: string | undefined,
  limit = 20,
): { items: T[]; nextCursor: string | null } {
  const start = cursor ? Number.parseInt(cursor, 10) : 0;
  if (!Number.isInteger(start) || start < 0)
    throw new DataError("invalid", "That page link is out of date.");
  const end = start + Math.min(Math.max(limit, 1), 100);
  return { items: rows.slice(start, end), nextCursor: end < rows.length ? String(end) : null };
}

export const sleep = (ms: number): Promise<void> =>
  ms > 0 ? new Promise((resolve) => setTimeout(resolve, ms)) : Promise.resolve();

/** The object without keys whose value is undefined, so a partial update never erases a field. */
export function defined<T extends object>(
  changes: T,
): { [K in keyof T]?: Exclude<T[K], undefined> } {
  const out: { [K in keyof T]?: Exclude<T[K], undefined> } = {};
  for (const key of Object.keys(changes) as (keyof T)[]) {
    const value = changes[key];
    if (value !== undefined) out[key] = value as Exclude<T[keyof T], undefined>;
  }
  return out;
}
