// Renders theme.css from tokens.ts and formats it with the repository's Prettier config,
// so the generated file passes `pnpm format:check` unchanged.
import { fileURLToPath } from "node:url";
import { format, resolveConfig } from "prettier";
import { renderThemeCss } from "../src/tokens/render-theme-css";

export const THEME_CSS_PATH = fileURLToPath(new URL("../src/tokens/theme.css", import.meta.url));

export async function buildThemeCss(): Promise<string> {
  const options = await resolveConfig(THEME_CSS_PATH);
  return format(renderThemeCss(), { ...options, filepath: THEME_CSS_PATH });
}
