import type { Metadata } from "next";
import { SectionStub } from "@/components/shells/SectionStub";

export const metadata: Metadata = { title: "Brotherhood" };

export default function Page() {
  return (
    <SectionStub
      title="Brotherhood"
      description="Wins, struggles and brothers who show up."
      flag="brotherhood_feed"
      part={33}
      probe={(ds, userId) => ds.community.feed(userId)}
    />
  );
}
