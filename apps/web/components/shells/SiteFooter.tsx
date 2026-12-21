"use client";

import { EmailCaptureForm, Wordmark, type EmailCaptureResult } from "@bam/ui";
import Link from "next/link";
import { LEGAL_NAV, PILLAR_NAV, PUBLIC_NAV, type NavItem } from "@/features/navigation/nav";

export interface SiteFooterProps {
  readonly enabledKeys: readonly string[];
  /** Configured social links only (Q07); none until Gibson sets them. */
  readonly social: readonly { readonly label: string; readonly href: string }[];
  readonly year: number;
}

const LIST_LINK =
  "inline-flex min-h-8 items-center text-body-sm text-text-muted no-underline hover:text-text";

function LinkList({
  title,
  items,
}: {
  readonly title: string;
  readonly items: readonly NavItem[];
}) {
  if (items.length === 0) return null;
  return (
    <div>
      <h2 className="font-sans text-body font-semibold tracking-normal normal-case">{title}</h2>
      <ul className="mt-3 flex flex-col gap-1">
        {items.map((item) => (
          <li key={item.key}>
            <Link href={item.href} className={LIST_LINK}>
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The newsletter form is a no-op success on mock data; Part 56 wires it to the list. */
function subscribe(): Promise<EmailCaptureResult> {
  return Promise.resolve({ ok: true });
}

/** The public site footer: pillars, academy and legal links, social links, newsletter. */
export function SiteFooter({ enabledKeys, social, year }: SiteFooterProps) {
  const enabled = (items: readonly NavItem[]) =>
    items.filter((item) => enabledKeys.includes(item.key));
  return (
    <footer className="mt-16 border-t border-border bg-surface">
      <div className="mx-auto grid max-w-[75rem] gap-10 px-4 py-12 md:grid-cols-2 md:px-6 xl:grid-cols-4 xl:px-8">
        <div className="flex flex-col gap-4">
          <Wordmark size={24} />
          <EmailCaptureForm
            source="newsletter"
            title="The weekly letter"
            description="One lesson, one mission, one win. Every Sunday."
            ctaLabel="Subscribe"
            onSubmit={subscribe}
          />
        </div>
        <LinkList title="Pillars" items={enabled(PILLAR_NAV)} />
        <LinkList title="Academy" items={enabled(PUBLIC_NAV)} />
        <LinkList title="Legal" items={enabled(LEGAL_NAV)} />
      </div>
      {/* The divider sits inside the padding so it lines up with the columns above. */}
      <div className="mx-auto max-w-[75rem] px-4 md:px-6 xl:px-8">
        <div className="flex flex-col gap-3 border-t border-border py-6 text-body-sm text-text-muted md:flex-row md:items-center md:justify-between">
          <p>© {year} Become-A-Man. Built for men who keep their word.</p>
          {social.length > 0 ? (
            <ul className="flex flex-wrap gap-4" aria-label="Social media">
              {social.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className={LIST_LINK}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    {link.label}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </footer>
  );
}
