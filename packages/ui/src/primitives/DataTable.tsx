"use client";

import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { Button } from "./Button";
import { Skeleton } from "./Skeleton";
import { EmptyState, ErrorState, type EmptyStateProps } from "./States";
import { Table } from "./Table";

export interface DataColumn<Row> {
  readonly key: string;
  readonly header: string;
  readonly cell: (row: Row) => ReactNode;
  /** Makes the column sortable by this value. */
  readonly sortValue?: (row: Row) => string | number;
  readonly align?: "start" | "end";
  /** Keep the cell on one line (dates, codes); the table scrolls sideways instead of wrapping. */
  readonly nowrap?: boolean;
}

type SortState = { readonly key: string; readonly direction: "ascending" | "descending" } | null;

export interface DataTableProps<Row> {
  readonly columns: readonly DataColumn<Row>[];
  readonly rows: readonly Row[];
  readonly rowKey: (row: Row) => string;
  readonly caption: string;
  readonly hideCaption?: boolean;
  readonly density?: "compact" | "comfortable";
  /** Rows per page; omit to show every row. */
  readonly pageSize?: number;
  readonly loading?: boolean;
  /** Shows an ErrorState with a retry button. */
  readonly error?: {
    readonly message?: string;
    readonly onRetry: () => unknown;
  } | null;
  readonly empty: Pick<EmptyStateProps, "title" | "body" | "action" | "icon">;
  /** "cards" stacks each row as a card below 768 px instead of scrolling sideways. */
  readonly mobile?: "scroll" | "cards";
  readonly initialSort?: SortState;
}

function compare(a: string | number, b: string | number): number {
  return typeof a === "number" && typeof b === "number"
    ? a - b
    : String(a).localeCompare(String(b));
}

/** A table with sorting, pagination and built-in loading, empty and error states. */
export function DataTable<Row>({
  columns,
  rows,
  rowKey,
  caption,
  hideCaption = false,
  density = "comfortable",
  pageSize,
  loading = false,
  error = null,
  empty,
  mobile = "scroll",
  initialSort = null,
}: DataTableProps<Row>) {
  const [sort, setSort] = useState<SortState>(initialSort);
  const [page, setPage] = useState(1);

  const sorted = useMemo(() => {
    const column = columns.find((c) => c.key === sort?.key);
    if (!sort || !column?.sortValue) return [...rows];
    const value = column.sortValue;
    const out = [...rows].sort((a, b) => compare(value(a), value(b)));
    return sort.direction === "descending" ? out.reverse() : out;
  }, [rows, columns, sort]);

  const pageCount = pageSize ? Math.max(1, Math.ceil(sorted.length / pageSize)) : 1;
  const current = Math.min(page, pageCount);
  const visible = pageSize ? sorted.slice((current - 1) * pageSize, current * pageSize) : sorted;

  if (error) return <ErrorState body={error.message} onRetry={error.onRetry} variant="compact" />;
  if (!loading && rows.length === 0) return <EmptyState {...empty} variant="compact" />;

  const toggleSort = (key: string) => {
    setSort((prev) =>
      prev?.key === key
        ? { key, direction: prev.direction === "ascending" ? "descending" : "ascending" }
        : { key, direction: "ascending" },
    );
    setPage(1);
  };

  const table = (
    <Table
      caption={caption}
      hideCaption={hideCaption}
      density={density}
      aria-busy={loading || undefined}
    >
      <thead>
        <tr>
          {columns.map((column) => {
            const direction = sort?.key === column.key ? sort.direction : undefined;
            const SortIcon =
              direction === "ascending"
                ? ArrowUp
                : direction === "descending"
                  ? ArrowDown
                  : ArrowUpDown;
            return (
              <th
                key={column.key}
                scope="col"
                aria-sort={column.sortValue ? (direction ?? "none") : undefined}
                className={column.align === "end" ? "text-right" : undefined}
              >
                {column.sortValue ? (
                  <button
                    type="button"
                    onClick={() => {
                      toggleSort(column.key);
                    }}
                    className="-mx-2 inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-sm px-2 font-semibold text-text-muted hover:text-text"
                  >
                    {column.header}
                    <SortIcon aria-hidden="true" className="size-4" strokeWidth={1.75} />
                  </button>
                ) : (
                  column.header
                )}
              </th>
            );
          })}
        </tr>
      </thead>
      <tbody>
        {loading
          ? Array.from({ length: pageSize ?? 3 }, (_, i) => (
              <tr key={`skeleton-${String(i)}`} aria-hidden="true">
                {columns.map((column) => (
                  <td key={column.key}>
                    <Skeleton shape="text" />
                  </td>
                ))}
              </tr>
            ))
          : visible.map((row) => (
              <tr key={rowKey(row)}>
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={cn(
                      column.align === "end" && "text-right numeric",
                      column.nowrap && "whitespace-nowrap",
                    )}
                  >
                    {column.cell(row)}
                  </td>
                ))}
              </tr>
            ))}
      </tbody>
    </Table>
  );

  return (
    <div className="flex flex-col gap-3">
      {loading ? (
        <p className="sr-only" role="status">
          Loading {caption}
        </p>
      ) : null}
      {mobile === "cards" ? (
        <>
          <div className="hidden md:block">{table}</div>
          <ul
            className="flex flex-col gap-3 md:hidden"
            aria-label={caption}
            aria-busy={loading || undefined}
          >
            {(loading ? [] : visible).map((row) => (
              <li key={rowKey(row)} className="rounded-md border border-border bg-surface p-4">
                <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
                  {columns.map((column) => (
                    <div key={column.key} className="contents">
                      <dt className="text-body-sm text-text-muted">{column.header}</dt>
                      <dd className="text-body">{column.cell(row)}</dd>
                    </div>
                  ))}
                </dl>
              </li>
            ))}
            {loading ? (
              <li aria-hidden="true">
                <Skeleton shape="card" />
              </li>
            ) : null}
          </ul>
        </>
      ) : (
        table
      )}
      {pageSize && pageCount > 1 && !loading ? (
        <div className="flex items-center justify-between gap-3">
          <Button
            variant="ghost"
            size="sm"
            disabled={current <= 1}
            onClick={() => {
              setPage(current - 1);
            }}
          >
            Previous page
          </Button>
          <p className={cn("text-body-sm text-text-muted numeric")} aria-live="polite">
            Page {current} of {pageCount}
          </p>
          <Button
            variant="ghost"
            size="sm"
            disabled={current >= pageCount}
            onClick={() => {
              setPage(current + 1);
            }}
          >
            Next page
          </Button>
        </div>
      ) : null}
    </div>
  );
}
