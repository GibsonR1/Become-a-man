import type { IsoDate } from "@bam/core";

/** Inclusive range of calendar days. */
export interface DateRange {
  readonly from: IsoDate;
  readonly to: IsoDate;
}

export interface PageRequest {
  /** Opaque cursor from the previous page; omit for the first page. */
  readonly cursor?: string;
  readonly limit?: number;
}

export interface Page<T> {
  readonly items: readonly T[];
  /** Pass back as `cursor` for the next page; null when there are no more. */
  readonly nextCursor: string | null;
}
