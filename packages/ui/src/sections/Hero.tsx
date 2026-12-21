import { Emblem } from "../brand/Emblem";
import { cn } from "../lib/cn";
import { AppLink } from "../primitives/AppLink";
import { buttonVariants } from "../primitives/button-variants";

export interface SectionCta {
  readonly label: string;
  readonly href: string;
}

export interface HeroProps {
  readonly eyebrow?: string;
  readonly title: string;
  readonly subtitle: string;
  readonly primaryCta: SectionCta;
  readonly secondaryCta?: SectionCta;
  /** Show the emblem art beside the text (default true). */
  readonly art?: boolean;
  /** The page's h1 by default; 2 where a page already has one. */
  readonly headingLevel?: 1 | 2;
  readonly className?: string;
}

/** The manifesto opening: eyebrow, display headline, one sentence, one primary action. */
export function Hero({
  eyebrow,
  title,
  subtitle,
  primaryCta,
  secondaryCta,
  art = true,
  headingLevel = 1,
  className,
}: HeroProps) {
  const Heading = headingLevel === 1 ? "h1" : "h2";
  return (
    <section
      className={cn("grid items-center gap-10 py-16 md:py-24 lg:grid-cols-[1fr_auto]", className)}
    >
      <div className="flex max-w-3xl flex-col gap-5">
        {eyebrow ? <p className="text-overline text-accent-text">{eyebrow}</p> : null}
        <Heading className="font-display text-display-2xl leading-[1.05] uppercase">
          {title}
        </Heading>
        <p className="max-w-prose text-body-lg text-text-muted">{subtitle}</p>
        <div className="flex flex-col gap-3 md:flex-row">
          <AppLink
            href={primaryCta.href}
            className={buttonVariants({ variant: "primary", size: "lg" })}
          >
            {primaryCta.label}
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
      </div>
      {art ? (
        <div className="hidden justify-center text-text lg:flex" aria-hidden="true">
          <Emblem size={240} />
        </div>
      ) : null}
    </section>
  );
}
