"use client";

import { Command as CommandPrimitive } from "cmdk";
import { Search } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "../lib/cn";
import { Dialog } from "./Dialog";

export interface CommandItem {
  readonly id: string;
  readonly label: string;
  /** Group heading, for example "Go to" or "Library". */
  readonly group: string;
  readonly href: string;
  readonly icon?: ReactNode;
  /** Extra words to match, for example a pillar or type. */
  readonly keywords?: readonly string[];
}

export interface CommandPaletteProps {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly items: readonly CommandItem[];
  /** Called with the chosen item's href; the app navigates. */
  readonly onSelect: (href: string) => void;
  readonly placeholder?: string;
}

/**
 * Plain substring matching on the label and keywords. cmdk's default fuzzy score lets "me" match
 * "The control split", which reads as noise in a short list of names.
 */
function matches(_value: string, search: string, keywords?: string[]): number {
  const query = search.trim().toLowerCase();
  if (!query) return 1;
  return (keywords ?? []).some((word) => word.toLowerCase().includes(query)) ? 1 : 0;
}

/**
 * Search everything from one box (Ctrl or Cmd + K in the academy). Arrow keys move, Enter
 * opens, Escape closes. Built on cmdk inside the Dialog, so focus is trapped and returned.
 */
export function CommandPalette({
  open,
  onOpenChange,
  items,
  onSelect,
  placeholder = "Search sections and the library",
}: CommandPaletteProps) {
  const groups = [...new Set(items.map((entry) => entry.group))];
  return (
    <Dialog
      title="Search"
      description="Find a section or a library item."
      hideDescription
      open={open}
      onOpenChange={onOpenChange}
      className="md:max-w-xl"
    >
      <CommandPrimitive loop label="Search" filter={matches} className="flex flex-col">
        <div className="flex items-center gap-2 border-b border-border px-3">
          <Search
            aria-hidden="true"
            className="size-5 shrink-0 text-text-muted"
            strokeWidth={1.75}
          />
          <CommandPrimitive.Input
            placeholder={placeholder}
            className="min-h-12 w-full bg-transparent text-body text-text placeholder:text-text-subtle focus-visible:outline-none"
          />
        </div>
        <CommandPrimitive.List className="max-h-80 overflow-y-auto p-2">
          <CommandPrimitive.Empty className="px-3 py-6 text-center text-body-sm text-text-muted">
            Nothing matches. Try a section name, like Learn or Coach.
          </CommandPrimitive.Empty>
          {groups.map((group) => (
            <CommandPrimitive.Group
              key={group}
              heading={group}
              className="[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:text-overline [&_[cmdk-group-heading]]:text-text-muted"
            >
              {items
                .filter((entry) => entry.group === group)
                .map((entry) => (
                  <CommandPrimitive.Item
                    key={entry.id}
                    value={entry.id}
                    keywords={[entry.label, ...(entry.keywords ?? [])]}
                    onSelect={() => {
                      onOpenChange(false);
                      onSelect(entry.href);
                    }}
                    className={cn(
                      "flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-3 text-body text-text",
                      "data-[selected=true]:bg-surface-raised [&_svg]:size-5 [&_svg]:shrink-0 [&_svg]:text-text-muted",
                    )}
                  >
                    {entry.icon}
                    {entry.label}
                  </CommandPrimitive.Item>
                ))}
            </CommandPrimitive.Group>
          ))}
        </CommandPrimitive.List>
      </CommandPrimitive>
    </Dialog>
  );
}
