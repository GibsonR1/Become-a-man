import { ExternalLink, MessageSquare, Phone } from "lucide-react";
import { useId, type ReactNode } from "react";
import { cn } from "../lib/cn";

export interface CrisisResource {
  readonly country: string;
  /** The service, for example "988 Suicide & Crisis Lifeline". */
  readonly name: string;
  /** Shown as typed and dialled from `tel`. */
  readonly phone: string;
  /** The dialable form, for example "988" or "+441161 23". Digits and + only. */
  readonly tel: string;
  /** How to text, for example "Text 988". */
  readonly text?: string;
}

export interface CrisisPanelProps {
  /** The human-written message (content/charter/crisis-message.md); never AI text. */
  readonly title: string;
  readonly message: ReactNode;
  readonly resources: readonly CrisisResource[];
  readonly className?: string;
}

/**
 * Helplines for a member in crisis. Always high contrast, never animated and never
 * dismissible. The container is an alert, so it is announced as soon as it appears.
 */
export function CrisisPanel({ title, message, resources, className }: CrisisPanelProps) {
  const titleId = useId();
  return (
    <section
      role="alert"
      aria-labelledby={titleId}
      className={cn("rounded-lg border-2 border-text bg-text p-5 text-bg md:p-6", className)}
    >
      <h2 id={titleId} className="font-sans text-h3 normal-case">
        {title}
      </h2>
      <div className="mt-2 flex flex-col gap-2 text-body-lg">{message}</div>
      <ul className="mt-4 grid gap-3 md:grid-cols-2">
        {resources.map((resource) => (
          <li
            key={`${resource.country}-${resource.name}`}
            className="rounded-md border border-bg p-3"
          >
            <p className="text-body-sm font-semibold">{resource.country}</p>
            <p className="text-body-sm">{resource.name}</p>
            <a
              href={`tel:${resource.tel}`}
              className="mt-2 inline-flex min-h-11 items-center gap-2 text-h4 font-semibold text-bg underline underline-offset-4 focus-visible:outline-bg"
            >
              <Phone aria-hidden="true" className="size-5" strokeWidth={2} />
              Call {resource.phone}
            </a>
            {resource.text ? (
              <p className="flex items-center gap-2 text-body-sm">
                <MessageSquare aria-hidden="true" className="size-4" strokeWidth={2} />
                {resource.text}
              </p>
            ) : null}
          </li>
        ))}
      </ul>
      <a
        href="https://findahelpline.com"
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 inline-flex min-h-11 items-center gap-2 font-semibold text-bg underline underline-offset-4 focus-visible:outline-bg"
      >
        Find a helpline in your country
        <ExternalLink aria-hidden="true" className="size-4" strokeWidth={2} />
        <span className="sr-only">(opens in a new tab)</span>
      </a>
    </section>
  );
}
