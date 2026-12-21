/** Shared overlay classes (docs/BUILD_PLAN.md §6.3 z-index, §6.4 motion). */
export const OVERLAY_BACKDROP =
  "fixed inset-0 z-(--z-dialog) bg-bg/80 data-[state=open]:animate-fade-in data-[state=closed]:animate-fade-out";

export const OVERLAY_PANEL =
  "z-(--z-dialog) bg-surface text-text shadow-popover outline-none dark:border dark:border-border";

export const CLOSE_BUTTON =
  "absolute top-2 right-2 inline-flex size-11 cursor-pointer items-center justify-center rounded-md text-text-muted hover:bg-surface-raised hover:text-text";
