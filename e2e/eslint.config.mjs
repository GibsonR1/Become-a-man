import { baseConfig } from "@bam/config/eslint/base";

export default [
  ...baseConfig,
  { ignores: ["playwright-report/**", "test-results/**"] },
  {
    languageOptions: {
      parserOptions: { tsconfigRootDir: import.meta.dirname },
    },
  },
];
