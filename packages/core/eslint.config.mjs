import { baseConfig } from "@bam/config/eslint/base";

export default [
  ...baseConfig,
  {
    languageOptions: {
      parserOptions: { tsconfigRootDir: import.meta.dirname },
    },
  },
];
