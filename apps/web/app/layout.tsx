import { ThemeProvider, Toasts } from "@bam/ui";
import { color } from "@bam/ui/tokens";
import type { Metadata, Viewport } from "next";
import { Inter, Oswald } from "next/font/google";
import type { ReactNode } from "react";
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
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    // next-themes sets data-theme on <html> before first paint, so React must not warn about it.
    <html lang="en" className={`${oswald.variable} ${inter.variable}`} suppressHydrationWarning>
      <body>
        <ThemeProvider>
          {children}
          <Toasts />
        </ThemeProvider>
      </body>
    </html>
  );
}
