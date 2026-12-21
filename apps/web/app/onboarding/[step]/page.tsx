import type { Metadata } from "next";
import { SectionStub } from "@/components/shells/SectionStub";

export const metadata: Metadata = { title: "Your Man Profile" };

export default function Page() {
  return (
    <SectionStub
      title="Your Man Profile"
      description="A few honest questions, one at a time."
      flag="onboarding"
      part={16}
    />
  );
}
