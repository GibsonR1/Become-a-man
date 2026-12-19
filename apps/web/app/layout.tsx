import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Become-A-Man",
    template: "%s · Become-A-Man",
  },
  description:
    "A training academy that gives every man a clear, practical path to become strong in body, mind, character, relationships, work and faith.",
};

export const viewport: Viewport = {
  // Dark first: until the design tokens arrive (Part 03), let the browser render its own
  // dark or light defaults to match the visitor's system setting.
  colorScheme: "dark light",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
