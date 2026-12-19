"use client";

import { Command as CommandPrimitive } from "cmdk";
import { Check, ChevronsUpDown, Plus, Search, X } from "lucide-react";
import { Popover as PopoverPrimitive } from "radix-ui";
import { useId, useState } from "react";
import { cn } from "../lib/cn";
import { FIELD_BOX } from "./field-styles";
import { useFieldControl } from "./form-field-context";
import { Spinner } from "./Spinner";

export interface ComboboxOption {
  readonly value: string;
  readonly label: string;
}

interface CommonProps {
  readonly options: readonly ComboboxOption[];
  readonly placeholder?: string;
  readonly searchPlaceholder?: string;
  readonly emptyText?: string;
  /** Shows a loading row instead of results (for options fetched as the member types). */
  readonly loading?: boolean;
  /** Offers "Add “…”" when the search matches nothing exactly; called with the typed text. */
  readonly onCreate?: (label: string) => void;
  readonly invalid?: boolean;
  readonly disabled?: boolean;
  readonly id?: string;
  readonly className?: string;
}

interface SingleProps extends CommonProps {
  readonly multiple?: false;
  readonly value?: string | null;
  readonly defaultValue?: string | null;
  readonly onValueChange?: (value: string | null) => void;
}

interface MultipleProps extends CommonProps {
  readonly multiple: true;
  readonly value?: readonly string[];
  readonly defaultValue?: readonly string[];
  readonly onValueChange?: (value: string[]) => void;
}

export type ComboboxProps = SingleProps | MultipleProps;

function toList(value: string | readonly string[] | null | undefined): string[] {
  if (value === null || value === undefined) return [];
  return typeof value === "string" ? [value] : [...value];
}

/**
 * A searchable list (role models, skills). Single picks one and closes; multiple keeps the list
 * open and shows each choice as a chip with a remove button.
 */
export function Combobox(props: ComboboxProps) {
  const {
    options,
    placeholder = "Choose…",
    searchPlaceholder = "Search…",
    emptyText = "No matches.",
    loading = false,
    onCreate,
    invalid,
    disabled = false,
    id,
    className,
  } = props;
  const field = useFieldControl({ id, invalid });
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [internal, setInternal] = useState<string[]>(() => toList(props.defaultValue));
  const [created, setCreated] = useState<ComboboxOption[]>([]);
  const selected = props.value === undefined ? internal : toList(props.value);
  const all = [...options, ...created.filter((c) => !options.some((o) => o.value === c.value))];
  const labelFor = (value: string) => all.find((o) => o.value === value)?.label ?? value;

  const commit = (next: string[]) => {
    setInternal(next);
    if (props.multiple) props.onValueChange?.(next);
    else props.onValueChange?.(next[0] ?? null);
  };

  const pick = (value: string) => {
    if (props.multiple) {
      commit(selected.includes(value) ? selected.filter((v) => v !== value) : [...selected, value]);
    } else {
      commit([value]);
      setOpen(false);
    }
    setQuery("");
  };

  const trimmed = query.trim();
  const canCreate =
    onCreate !== undefined &&
    trimmed.length > 0 &&
    !all.some((o) => o.label.toLowerCase() === trimmed.toLowerCase());

  return (
    <div className={cn("flex w-full flex-col gap-2", className)}>
      {props.multiple && selected.length > 0 ? (
        <ul aria-label="Selected" className="flex flex-wrap gap-2">
          {selected.map((value) => (
            <li
              key={value}
              className="inline-flex items-center gap-1 rounded-sm border border-border bg-surface-raised py-1 pr-1 pl-2 text-body-sm text-text"
            >
              {labelFor(value)}
              <button
                type="button"
                aria-label={`Remove ${labelFor(value)}`}
                disabled={disabled}
                onClick={() => {
                  commit(selected.filter((v) => v !== value));
                }}
                className="inline-flex size-6 cursor-pointer items-center justify-center rounded-sm text-text-muted hover:bg-surface hover:text-text"
              >
                <X aria-hidden="true" className="size-4" strokeWidth={2} />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
        <PopoverPrimitive.Trigger asChild disabled={disabled}>
          <button
            type="button"
            role="combobox"
            aria-expanded={open}
            aria-haspopup="listbox"
            aria-controls={open ? listId : undefined}
            {...field}
            className={cn(
              FIELD_BOX,
              "min-h-11 cursor-pointer justify-between px-3 text-left text-body",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
              "disabled:cursor-not-allowed disabled:opacity-70 aria-invalid:border-2 aria-invalid:border-danger",
            )}
          >
            <span
              className={cn(
                "truncate",
                (props.multiple === true || selected.length === 0) && "text-text-subtle",
              )}
            >
              {!props.multiple && selected[0] !== undefined ? labelFor(selected[0]) : placeholder}
            </span>
            <ChevronsUpDown
              aria-hidden="true"
              className="size-5 shrink-0 text-text-muted"
              strokeWidth={1.75}
            />
          </button>
        </PopoverPrimitive.Trigger>
        <PopoverPrimitive.Portal>
          <PopoverPrimitive.Content
            align="start"
            sideOffset={6}
            className="z-(--z-dropdown) w-(--radix-popover-trigger-width) min-w-64 rounded-md border border-border bg-surface-raised text-text shadow-popover"
          >
            <CommandPrimitive loop>
              <div className="flex items-center gap-2 border-b border-border px-3">
                <Search
                  aria-hidden="true"
                  className="size-4 shrink-0 text-text-muted"
                  strokeWidth={1.75}
                />
                <CommandPrimitive.Input
                  value={query}
                  onValueChange={setQuery}
                  placeholder={searchPlaceholder}
                  aria-label={searchPlaceholder.replace(/…$/, "")}
                  onKeyDown={(event) => {
                    const last = selected.at(-1);
                    if (
                      event.key === "Backspace" &&
                      query === "" &&
                      props.multiple &&
                      last !== undefined
                    ) {
                      commit(selected.slice(0, -1));
                    }
                  }}
                  className="h-11 w-full bg-transparent text-body text-text placeholder:text-text-subtle focus-visible:outline-none"
                />
              </div>
              <CommandPrimitive.List id={listId} className="max-h-64 overflow-y-auto p-1">
                {loading ? (
                  <CommandPrimitive.Loading>
                    <div className="flex items-center gap-2 px-3 py-3 text-body-sm text-text-muted">
                      <Spinner size="sm" label={null} /> Loading…
                    </div>
                  </CommandPrimitive.Loading>
                ) : (
                  <>
                    {canCreate ? null : (
                      <CommandPrimitive.Empty className="px-3 py-3 text-body-sm text-text-muted">
                        {emptyText}
                      </CommandPrimitive.Empty>
                    )}
                    {all.map((option) => (
                      <CommandPrimitive.Item
                        key={option.value}
                        value={option.value}
                        keywords={[option.label]}
                        onSelect={() => {
                          pick(option.value);
                        }}
                        className="flex min-h-11 cursor-pointer items-center gap-2 rounded-sm px-3 text-body data-[selected=true]:bg-surface"
                      >
                        <Check
                          aria-hidden="true"
                          className={cn(
                            "size-5 text-accent-text",
                            !selected.includes(option.value) && "invisible",
                          )}
                          strokeWidth={2}
                        />
                        {option.label}
                      </CommandPrimitive.Item>
                    ))}
                    {canCreate ? (
                      <CommandPrimitive.Item
                        value={`create:${trimmed}`}
                        forceMount
                        onSelect={() => {
                          onCreate(trimmed);
                          setCreated((list) => [...list, { value: trimmed, label: trimmed }]);
                          pick(trimmed);
                        }}
                        className="flex min-h-11 cursor-pointer items-center gap-2 rounded-sm px-3 text-body text-accent-text data-[selected=true]:bg-surface"
                      >
                        <Plus aria-hidden="true" className="size-5" strokeWidth={2} />
                        Add “{trimmed}”
                      </CommandPrimitive.Item>
                    ) : null}
                  </>
                )}
              </CommandPrimitive.List>
            </CommandPrimitive>
          </PopoverPrimitive.Content>
        </PopoverPrimitive.Portal>
      </PopoverPrimitive.Root>
    </div>
  );
}
