import { nextConfig } from "@bam/config/eslint/next";

export default [
  ...nextConfig,
  {
    languageOptions: {
      parserOptions: { tsconfigRootDir: import.meta.dirname },
    },
  },
];
