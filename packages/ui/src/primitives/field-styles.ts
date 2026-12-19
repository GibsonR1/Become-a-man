/**
 * The box shared by Input, Textarea, Select and Combobox triggers. The focus ring sits on the
 * box (so it surrounds prefixes and suffixes); input-border meets 3:1 (WCAG 1.4.11).
 */
export const FIELD_BOX = [
  "flex w-full items-center gap-2 rounded-sm border border-border-input bg-surface text-text",
  "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus-ring",
  "has-[[aria-invalid=true]]:border-danger has-[[aria-invalid=true]]:border-2",
  // Match the field itself: :read-only alone also matches buttons and spans inside the box.
  "has-[input:disabled,textarea:disabled]:cursor-not-allowed has-[input:disabled,textarea:disabled]:opacity-70",
  "has-[input[readonly]:not(:disabled),textarea[readonly]:not(:disabled)]:bg-surface-raised",
].join(" ");

/** The bare native control inside FIELD_BOX: no border or outline of its own. */
export const FIELD_CONTROL =
  "min-w-0 flex-1 bg-transparent text-body text-text placeholder:text-text-subtle focus-visible:outline-none disabled:cursor-not-allowed";
