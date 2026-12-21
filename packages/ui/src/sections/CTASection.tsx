import { cn } from "../lib/cn";
import { AppLink } from "../primitives/AppLink";
import { buttonVariants } from "../primitives/button-variants";
import type { SectionCta } from "./Hero";

export interface CTASectionProps {
  readonly title: string;
  readonly body?: string;
  readonly cta: SectionCta;
  readonly secondaryCta?: SectionCta;
  readonly className?: string;
}

/** The closing call to action at the foot of a public page. */
export function CTASection({ title, body, cta, secondaryCta, className }: CTASectionProps) {
  return (
    <section
      className={cn(
        "my-12 flex flex-col items-start gap-4 rounded-lg border border-accent-graphic bg-surface p-6 md:my-16 md:p-10",
        className,
      )}
    >
      <h2 className="max-w-3xl">{title}</h2>
      {body ? <p className="max-w-prose text-body-lg text-text-muted">{body}</p> : null}
      <div className="flex flex-col gap-3 md:flex-row">
        <AppLink href={cta.href} className={buttonVariants({ variant: "primary", size: "lg" })}>
          {cta.label}
        </AppLink>
        {secondaryCta ? (
          <AppLink
            href={secondaryCta.href}
            className={buttonVariants({ variant: "secondary", size: "lg" })}
          >
            {secondaryCta.label}
          </AppLink>
        ) : null}
      </div>
    </section>
  );
}
