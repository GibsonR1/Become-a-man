import type { ReactNode } from "react";
import { cn } from "../lib/cn";

export interface ProseProps {
  readonly children: ReactNode;
  readonly className?: string;
}

/** Typography for long-form text: 70-character lines, spaced headings, lists and links. */
export function Prose({ children, className }: ProseProps) {
  return (
    <div
      className={cn(
        "max-w-prose text-body-lg text-text",
        "[&_h2]:mt-10 [&_h2]:text-h2 [&_h3]:mt-8 [&_h3]:text-h3 [&_h4]:mt-6 [&_h4]:text-h4 [&>*+*]:mt-5",
        "[&_li]:text-text-muted [&_li+li]:mt-2 [&_p]:text-text-muted",
        "[&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6",
        "[&_a]:text-accent-text [&_a]:underline [&_a]:underline-offset-4 [&_strong]:text-text",
        "[&_blockquote]:border-l-4 [&_blockquote]:border-accent-graphic [&_blockquote]:pl-4 [&_blockquote]:text-text",
        "[&_hr]:border-border",
        className,
      )}
    >
      {children}
    </div>
  );
}
