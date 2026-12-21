import type { Metadata } from "next";
import { SectionStub } from "@/components/shells/SectionStub";

export const metadata: Metadata = { title: "Coach" };

export default function Page() {
  return (
    <SectionStub
      title="Coach"
      description="Ask, get the truth, and leave with one next action."
      flag="coach"
      part={23}
      probe={(ds, userId) => ds.coach.threads(userId)}
    />
  );
}
