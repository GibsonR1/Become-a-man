import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  typedRoutes: true,
  // Internal packages are TypeScript source (no build step); Next compiles them.
  transpilePackages: ["@bam/ui", "@bam/core", "@bam/db"],
  experimental: {
    // `next dev` keeps an agent-rules block in AGENTS.md pointing to the version-matched
    // docs in node_modules/next/dist/docs (kept). Upgrade nudges are off: moving to a new
    // version is a planned change (docs/BUILD_PLAN.md §2).
    agentUpgrade: false,
  },
};

export default nextConfig;
