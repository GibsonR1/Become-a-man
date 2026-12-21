import type { ReactNode } from "react";

export interface UsageProps {
  readonly use: string;
  readonly avoid: string;
}

/** The "when to use it, when not to" note under each component. */
export function Usage({ use, avoid }: UsageProps) {
  return (
    <dl className="mb-6 grid max-w-prose gap-1 text-body-sm">
      <div className="flex gap-2">
        <dt className="font-semibold text-success">Use</dt>
        <dd className="text-text-muted">{use}</dd>
      </div>
      <div className="flex gap-2">
        <dt className="font-semibold text-danger">Avoid</dt>
        <dd className="text-text-muted">{avoid}</dd>
      </div>
    </dl>
  );
}

export function Sample({
  label,
  children,
}: {
  readonly label: string;
  readonly children: ReactNode;
}) {
  return (
    <div className="flex flex-col items-start gap-2">
      <span className="text-caption text-text-muted">{label}</span>
      {children}
    </div>
  );
}
