import type { Metadata } from "next";
import { SectionStub } from "@/components/shells/SectionStub";

export const metadata: Metadata = { title: "Track" };

export default function Page() {
  return (
    <SectionStub
      title="Track"
      description="Log today and watch the trends."
      flag="trackers"
      part={26}
      probe={(ds, userId) => ds.habits.list(userId)}
    />
  );
}
