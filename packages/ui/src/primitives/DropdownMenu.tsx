"use client";

import { DropdownMenu as MenuPrimitive } from "radix-ui";
import type { ReactElement, ReactNode } from "react";
import { cn } from "../lib/cn";

export interface MenuAction {
  readonly type?: "item";
  readonly label: string;
  readonly onSelect: () => void;
  readonly icon?: ReactNode;
  readonly disabled?: boolean;
  /** Danger styling for delete, leave and similar. */
  readonly destructive?: boolean;
}

export interface MenuGroup {
  readonly type: "group";
  readonly label: string;
  readonly items: readonly MenuAction[];
}

export interface MenuSeparator {
  readonly type: "separator";
}

export type MenuEntry = MenuAction | MenuGroup | MenuSeparator;

export interface DropdownMenuProps {
  /** The button that opens the menu (an IconButton or Button). */
  readonly trigger: ReactElement;
  readonly items: readonly MenuEntry[];
  readonly align?: "start" | "center" | "end";
}

const ITEM =
  "flex min-h-11 cursor-pointer items-center gap-2 rounded-sm px-3 text-body outline-none select-none data-[highlighted]:bg-surface data-[disabled]:cursor-not-allowed data-[disabled]:opacity-70";

function Action({ item }: { readonly item: MenuAction }) {
  return (
    <MenuPrimitive.Item
      disabled={item.disabled}
      onSelect={item.onSelect}
      className={cn(ITEM, item.destructive && "text-danger")}
    >
      {item.icon ? (
        <span aria-hidden="true" className="inline-flex [&_svg]:size-5">
          {item.icon}
        </span>
      ) : null}
      {item.label}
    </MenuPrimitive.Item>
  );
}

/** A menu of actions. Arrow keys move, typing jumps to an item, Enter selects, Esc closes. */
export function DropdownMenu({ trigger, items, align = "end" }: DropdownMenuProps) {
  return (
    <MenuPrimitive.Root>
      <MenuPrimitive.Trigger asChild>{trigger}</MenuPrimitive.Trigger>
      <MenuPrimitive.Portal>
        <MenuPrimitive.Content
          align={align}
          sideOffset={6}
          collisionPadding={8}
          className="z-(--z-dropdown) min-w-56 rounded-md border border-border bg-surface-raised p-1 text-text shadow-popover data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in"
        >
          {items.map((entry, index) => {
            if (entry.type === "separator") {
              return (
                <MenuPrimitive.Separator
                  key={`sep-${String(index)}`}
                  className="my-1 h-px bg-border"
                />
              );
            }
            if (entry.type === "group") {
              return (
                <MenuPrimitive.Group key={entry.label}>
                  <MenuPrimitive.Label className="px-3 pt-2 pb-1 text-overline text-text-muted uppercase">
                    {entry.label}
                  </MenuPrimitive.Label>
                  {entry.items.map((item) => (
                    <Action key={item.label} item={item} />
                  ))}
                </MenuPrimitive.Group>
              );
            }
            return <Action key={entry.label} item={entry} />;
          })}
        </MenuPrimitive.Content>
      </MenuPrimitive.Portal>
    </MenuPrimitive.Root>
  );
}
