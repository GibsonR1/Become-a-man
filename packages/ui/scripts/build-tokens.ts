// Writes packages/ui/src/tokens/theme.css from tokens.ts. Run: pnpm --filter @bam/ui tokens
import { writeFile } from "node:fs/promises";
import { buildThemeCss, THEME_CSS_PATH } from "./theme-css";

await writeFile(THEME_CSS_PATH, await buildThemeCss());
process.stdout.write(`tokens: wrote ${THEME_CSS_PATH}\n`);
