// Lints the root tooling: scripts/ and vitest.config.ts. Each workspace package has its own config.
import { nodeConfig } from "@bam/config/eslint/node";

export default [
  ...nodeConfig,
  {
    languageOptions: {
      parserOptions: { tsconfigRootDir: import.meta.dirname },
    },
  },
];
