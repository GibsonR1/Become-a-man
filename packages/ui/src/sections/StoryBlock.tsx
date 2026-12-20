import type { ReactNode } from "react";
import { cn } from "../lib/cn";

export interface StoryBlockProps {
  readonly eyebrow?: string;
  readonly title: string;
  /** The story text (paragraphs). */
  readonly children: ReactNode;
  /** An image or other media; the app passes next/image. */
  readonly media?: ReactNode;
  /** Media on the left on wide screens. */
  readonly reverse?: boolean;
  readonly className?: string;
}

/** Long text beside an image, for the member-zero story and About. */
export function StoryBlock({
  eyebrow,
  title,
  children,
  media,
  reverse = false,
  className,
}: StoryBlockProps) {
  return (
    <section
      className={cn("grid items-center gap-8 py-12 md:py-16", media && "lg:grid-cols-2", className)}
    >
      <div className={cn("flex max-w-prose flex-col gap-4", reverse && "lg:order-2")}>
        {eyebrow ? <p className="text-overline text-accent-text">{eyebrow}</p> : null}
        <h2>{title}</h2>
        <div className="flex flex-col gap-4 text-body-lg text-text-muted">{children}</div>
      </div>
      {media ? <div className="overflow-hidden rounded-lg">{media}</div> : null}
    </section>
  );
}
