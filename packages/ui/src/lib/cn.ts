import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";
import { COLOR_ROLES, motion, radius, shadcnAliases, shadow, typeScale } from "../tokens/tokens";

/**
 * tailwind-merge told about our tokens. Without this it cannot tell `text-body` (a size)
 * from `text-text-muted` (a colour) and would drop one of them.
 */
const twMerge = extendTailwindMerge({
  override: {
    theme: {
      color: [...COLOR_ROLES, ...Object.keys(shadcnAliases), "transparent", "current"],
      text: Object.keys(typeScale),
      radius: Object.keys(radius),
      shadow: Object.keys(shadow.dark),
      ease: Object.keys(motion.easing),
      font: ["display", "sans"],
    },
  },
});

/** Join class names and let later Tailwind classes win over earlier, conflicting ones. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
