import type { Metadata } from "next";
import { SectionStub } from "@/components/shells/SectionStub";

export const metadata: Metadata = { title: "Repurpose" };

export default function Page() {
  return (
    <SectionStub
      title="Repurpose"
      description="One idea, many pieces."
      flag="repurpose"
      part={75}
    />
  );
}
