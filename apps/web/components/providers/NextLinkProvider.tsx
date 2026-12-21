"use client";

import { LinkProvider, type AppLinkComponentProps } from "@bam/ui";
import Link from "next/link";
import type { ReactNode } from "react";

function NextAppLink({ href, ...props }: AppLinkComponentProps) {
  return <Link href={href} {...props} />;
}

/** Makes every `AppLink` in packages/ui a Next.js client-side link. */
export function NextLinkProvider({ children }: { readonly children: ReactNode }) {
  return <LinkProvider component={NextAppLink}>{children}</LinkProvider>;
}
