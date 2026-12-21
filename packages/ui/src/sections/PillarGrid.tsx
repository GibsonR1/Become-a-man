import { PILLAR_NAMES, type PillarKey } from "@bam/core";
import { ArrowRight } from "lucide-react";
import { PILLAR_ICONS } from "../brand/pillar-icons";
import { cn } from "../lib/cn";
import { AppLink } from "../primitives/AppLink";

const ICON_TONE: Readonly<Record<PillarKey, string>> = {
  mind: "text-pillar-mind",
  strength: "text-pillar-strength",
  character: "text-pillar-character",
  connection: "text-pillar-connection",
  mission: "text-pillar-mission",
  spirit: "text-pillar-spirit",
};

export interface PillarGridItem {
  readonly key: PillarKey;
  /** One line on what this pillar builds. */
  readonly description: string;
  readonly topics: readonly string[];
}

export interface PillarGridProps {
  readonly title?: string;
  readonly intro?: string;
  readonly pillars: readonly PillarGridItem[];
  /** Each pillar links to `${hrefBase}/${key}`. */
  readonly hrefBase: string;
  readonly className?: string;
}

/** The six pillars with icon, name, one line and topics; each card links to its pillar. */
export function PillarGrid({ title, intro, pillars, hrefBase, className }: PillarGridProps) {
  return (
    <section className={cn("flex flex-col gap-6 py-12 md:py-16", className)}>
      {title ? (
        <div className="flex max-w-prose flex-col gap-2">
          <h2>{title}</h2>
          {intro ? <p className="text-text-muted">{intro}</p> : null}
        </div>
      ) : null}
      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {pillars.map((pillar) => {
          const Icon = PILLAR_ICONS[pillar.key];
          return (
            <li key={pillar.key}>
              <AppLink
                href={`${hrefBase}/${pillar.key}`}
                className="group flex h-full flex-col gap-3 rounded-lg border border-border bg-surface p-5 text-text no-underline transition-colors duration-(--duration-fast) hover:border-border-input hover:bg-surface-raised"
              >
                <span className="flex items-center gap-2">
                  <Icon
                    aria-hidden="true"
                    className={cn("size-6", ICON_TONE[pillar.key])}
                    strokeWidth={1.75}
                  />
                  <span className="text-h3 font-semibold">{PILLAR_NAMES[pillar.key]}</span>
                  <ArrowRight
                    aria-hidden="true"
                    className="ml-auto size-5 text-text-muted transition-transform duration-(--duration-fast) group-hover:translate-x-1 motion-reduce:group-hover:translate-x-0"
                  />
                </span>
                <span className="text-body-sm text-text-muted">{pillar.description}</span>
                <span className="text-body-sm text-text">{pillar.topics.join(" · ")}</span>
              </AppLink>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
