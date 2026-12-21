"use client";

import { useMediaQuery } from "./use-media-query";

export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

/**
 * True when the visitor asked for reduced motion. On the server it assumes true, so no
 * animation starts before the browser's real preference is known (docs/BUILD_PLAN.md §6.4).
 */
export function useReducedMotion(): boolean {
  return useMediaQuery(REDUCED_MOTION_QUERY, true);
}
