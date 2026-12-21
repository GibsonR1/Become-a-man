// Shared settings from @bam/config, plus where Tailwind v4's theme lives so the Tailwind
// plugin can sort our token classes (bg-bg, text-text-muted, ...).
import shared from "@bam/config/prettier" with { type: "json" };

/** @type {import("prettier").Config} */
const base = /** @type {import("prettier").Config} */ (shared);

/** @type {import("prettier").Config} */
const config = {
  ...base,
  tailwindStylesheet: "./apps/web/app/globals.css",
};

export default config;
