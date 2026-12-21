"use client";

import { ChevronDown } from "lucide-react";
import { Accordion as AccordionPrimitive } from "radix-ui";
import type { ReactNode } from "react";
import { cn } from "../lib/cn";

export interface AccordionItem {
  readonly value: string;
  readonly title: string;
  readonly content: ReactNode;
}

interface AccordionBaseProps {
  readonly items: readonly AccordionItem[];
  /** Heading level for the item titles, to fit the page outline. */
  readonly headingLevel?: 2 | 3 | 4;
  readonly className?: string;
}

export type AccordionProps = AccordionBaseProps &
  (
    | { readonly type?: "single"; readonly defaultValue?: string }
    | { readonly type: "multiple"; readonly defaultValue?: string[] }
  );

/** Expand and collapse sections. Single keeps one open at a time; multiple allows several. */
export function Accordion(props: AccordionProps) {
  const { items, headingLevel = 3, className } = props;
  const Heading = `h${String(headingLevel)}` as "h3";
  const body = items.map((item) => (
    <AccordionPrimitive.Item key={item.value} value={item.value} className="border-b border-border">
      <AccordionPrimitive.Header asChild>
        <Heading className="m-0 font-sans text-body normal-case">
          <AccordionPrimitive.Trigger className="group flex min-h-11 w-full cursor-pointer items-center justify-between gap-4 py-3 text-left font-semibold text-text hover:text-accent-text">
            {item.title}
            <ChevronDown
              aria-hidden="true"
              strokeWidth={1.75}
              className="size-5 shrink-0 text-text-muted transition-transform duration-(--duration-base) group-data-[state=open]:rotate-180"
            />
          </AccordionPrimitive.Trigger>
        </Heading>
      </AccordionPrimitive.Header>
      <AccordionPrimitive.Content className="pb-4 text-text-muted">
        {item.content}
      </AccordionPrimitive.Content>
    </AccordionPrimitive.Item>
  ));
  return props.type === "multiple" ? (
    <AccordionPrimitive.Root
      type="multiple"
      defaultValue={props.defaultValue ?? []}
      className={cn("w-full", className)}
    >
      {body}
    </AccordionPrimitive.Root>
  ) : (
    <AccordionPrimitive.Root
      type="single"
      collapsible
      defaultValue={props.defaultValue}
      className={cn("w-full", className)}
    >
      {body}
    </AccordionPrimitive.Root>
  );
}
