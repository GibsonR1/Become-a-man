import type { RankKey } from "@bam/core";
import { Download, type LucideIcon } from "lucide-react";
import { Wordmark } from "../brand/Wordmark";
import { cn } from "../lib/cn";
import { Button } from "../primitives/Button";
import { RankBadge } from "./RankBadge";

export interface ShareCardProps {
  readonly kind: "rank-up" | "badge";
  /** Headline, for example "Warrior" or "30-Day Discipline". */
  readonly title: string;
  /** The member's display name. */
  readonly name: string;
  /** One line, for example "1,500 XP earned in 41 days". */
  readonly detail: string;
  readonly rank?: RankKey;
  readonly badgeIcon?: LucideIcon;
  readonly format?: "story" | "square";
  /** Makes and downloads the image (next/og in Part 32). */
  readonly onDownload: () => void;
  readonly generating?: boolean;
  readonly className?: string;
}

/** A preview of the rank-up or badge image he can share, with a download button. */
export function ShareCard({
  kind,
  title,
  name,
  detail,
  rank,
  badgeIcon: BadgeIcon,
  format = "story",
  onDownload,
  generating = false,
  className,
}: ShareCardProps) {
  const story = format === "story";
  return (
    <div className={cn("flex flex-col items-start gap-3", className)}>
      <div
        role="img"
        aria-label={`Share image: ${name}, ${kind === "rank-up" ? "reached" : "earned"} ${title}. ${detail}`}
        data-format={format}
        className={cn(
          "flex flex-col items-center justify-between rounded-lg border border-accent-graphic bg-surface p-5 text-center",
          story ? "aspect-[9/16] w-56" : "aspect-square w-64",
        )}
      >
        <Wordmark size={18} />
        <div className="flex flex-col items-center gap-2">
          <span className="text-overline text-accent-text">
            {kind === "rank-up" ? "New rank" : "Badge earned"}
          </span>
          {kind === "rank-up" && rank ? (
            <RankBadge rank={rank} size="lg" showName={false} />
          ) : BadgeIcon ? (
            <span className="grid size-20 place-items-center rounded-full border-2 border-accent-graphic bg-surface-raised text-accent-text">
              <BadgeIcon aria-hidden="true" className="size-9" strokeWidth={1.75} />
            </span>
          ) : null}
          <span className="font-display text-h2 uppercase">{title}</span>
          <span className="text-body-sm text-text-muted">{detail}</span>
        </div>
        <span className="text-body-sm font-semibold">{name}</span>
      </div>
      <Button
        variant="secondary"
        size="sm"
        leftIcon={<Download aria-hidden="true" />}
        loading={generating}
        onClick={onDownload}
      >
        Download image
      </Button>
      <p role="status" className="text-body-sm text-text-muted">
        {generating ? "Making your image…" : ""}
      </p>
    </div>
  );
}
