import type { Metadata } from "next";
import { SectionStub } from "@/components/shells/SectionStub";

export const metadata: Metadata = { title: "Today" };

export default function Page() {
  return (
    <SectionStub
      title="Today"
      description="Your missions, habits and Man Score for today."
      flag="dashboard"
      part={17}
      probe={(ds, userId) => ds.scores.latest(userId)}
    />
  );
}
