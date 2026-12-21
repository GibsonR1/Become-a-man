import type { Metadata } from "next";
import { SectionStub } from "@/components/shells/SectionStub";

export const metadata: Metadata = { title: "Library" };

export default function Page() {
  return (
    <SectionStub
      title="Library"
      description="Summaries, frameworks, role models and passages."
      flag="library"
      part={22}
      probe={(ds) => ds.library.list()}
    />
  );
}
