import { TIER_NAMES, type TierKey } from "@bam/core";
import { Check, Minus } from "lucide-react";
import { Fragment } from "react";
import { cn } from "../lib/cn";
import { Table } from "../primitives/Table";

export interface ComparisonRow {
  readonly feature: string;
  /** true (included), false (not included) or a short value such as "300 a month". */
  readonly values: Readonly<Partial<Record<TierKey, boolean | string>>>;
}

export interface ComparisonGroup {
  readonly title: string;
  readonly rows: readonly ComparisonRow[];
}

export interface ComparisonTableProps {
  readonly caption: string;
  readonly tiers: readonly TierKey[];
  readonly groups: readonly ComparisonGroup[];
  readonly className?: string;
}

function Cell({ value }: { value: boolean | string | undefined }) {
  if (value === true) {
    return (
      <>
        <Check aria-hidden="true" className="mx-auto size-5 text-success" strokeWidth={2.5} />
        <span className="sr-only">Included</span>
      </>
    );
  }
  if (value === false || value === undefined) {
    return (
      <>
        <Minus aria-hidden="true" className="mx-auto size-5 text-text-subtle" strokeWidth={2} />
        <span className="sr-only">Not included</span>
      </>
    );
  }
  return <span className="text-body-sm">{value}</span>;
}

/**
 * Features × tiers as a real table. On small screens it scrolls inside its own box and the
 * feature column stays put.
 */
export function ComparisonTable({ caption, tiers, groups, className }: ComparisonTableProps) {
  return (
    <div className={cn("w-full", className)}>
      <Table
        caption={caption}
        hideCaption
        density="compact"
        className="min-w-[36rem] [&_th[scope=row]]:sticky [&_th[scope=row]]:left-0 [&_th[scope=row]]:z-10 [&_th[scope=row]]:bg-surface"
      >
        <thead>
          <tr>
            <th scope="col" className="sticky left-0 z-10 bg-surface">
              Feature
            </th>
            {tiers.map((tier) => (
              <th key={tier} scope="col" className="text-center">
                {TIER_NAMES[tier]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {groups.map((group) => (
            <Fragment key={group.title}>
              <tr>
                <th
                  scope="colgroup"
                  colSpan={tiers.length + 1}
                  className="bg-surface-raised text-left text-overline text-text-muted"
                >
                  {group.title}
                </th>
              </tr>
              {group.rows.map((row) => (
                <tr key={row.feature}>
                  <th scope="row" className="text-left font-normal whitespace-normal text-text">
                    {row.feature}
                  </th>
                  {tiers.map((tier) => (
                    <td key={tier} className="text-center">
                      <Cell value={row.values[tier]} />
                    </td>
                  ))}
                </tr>
              ))}
            </Fragment>
          ))}
        </tbody>
      </Table>
    </div>
  );
}
