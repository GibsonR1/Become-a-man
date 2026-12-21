import type { Metadata } from "next";
import { SectionStub } from "@/components/shells/SectionStub";

export const metadata: Metadata = { title: "Learn" };

export default function Page() {
  return (
    <SectionStub
      title="Learn"
      description="Your tracks, pillars and programs."
      flag="learn"
      part={19}
      probe={(ds, userId) => ds.progress.list(userId)}
    />
  );
}
