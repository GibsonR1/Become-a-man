import { ThemeProvider, Toasts } from "@bam/ui";
import { color } from "@bam/ui/tokens";
import type { Metadata, Viewport } from "next";
import { Inter, Oswald } from "next/font/google";
import { cookies } from "next/headers";
import type { ReactNode } from "react";
import { DevToolbar } from "@/components/shells/DevToolbar";
import { NextLinkProvider } from "@/components/providers/NextLinkProvider";
import { devRoutesEnabled } from "@/lib/data-source-config";
import { parsePersona, parseScenario, PERSONA_COOKIE, SCENARIO_COOKIE } from "@/lib/mock-cookies";
import "./globals.css";

const oswald = Oswald({
  subsets: ["latin"],
  weight: ["500", "600"],
  display: "swap",
  variable: "--font-oswald",
});

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: {
    default: "Become-A-Man",
    template: "%s · Become-A-Man",
  },
  description:
    "A training academy that gives every man a clear, practical path to become strong in body, mind, character, relationships, work and faith.",
};

export const viewport: Viewport = {
  // Dark is the default theme; ThemeProvider updates this when a member picks light.
  themeColor: color.dark.bg,
  // Lets the bottom tab bar pad itself for the iPhone home indicator (safe-area insets).
  viewportFit: "cover",
};

/** The DevToolbar exists only for mock data outside production builds (Part 08 dev routes). */
async function MockDevToolbar() {
  if (!devRoutesEnabled(process.env)) return null;
  const jar = await cookies();
  return (
    <DevToolbar
      persona={parsePersona(jar.get(PERSONA_COOKIE)?.value) ?? "signed-out"}
      scenario={parseScenario(jar.get(SCENARIO_COOKIE)?.value)}
    />
  );
}

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    // next-themes sets data-theme on <html> before first paint, so React must not warn about it.
    <html lang="en" className={`${oswald.variable} ${inter.variable}`} suppressHydrationWarning>
      <body>
        <ThemeProvider>
          <NextLinkProvider>
            {children}
            <MockDevToolbar />
          </NextLinkProvider>
          <Toasts />
        </ThemeProvider>
      </body>
    </html>
  );
}
