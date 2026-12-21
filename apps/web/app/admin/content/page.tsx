import type { Metadata } from "next";
import { SectionStub } from "@/components/shells/SectionStub";

export const metadata: Metadata = { title: "Content" };

export default function Page() {
  return (
    <SectionStub
      title="Content"
      description="Tracks, lessons, programs and the library."
      flag="admin"
      part={38}
    />
  );
}
