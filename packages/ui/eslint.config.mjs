import { reactConfig } from "@bam/config/eslint/react";

export default [
  ...reactConfig,
  {
    languageOptions: {
      parserOptions: { tsconfigRootDir: import.meta.dirname },
    },
  },
];
