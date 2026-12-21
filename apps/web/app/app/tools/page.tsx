import type { Metadata } from "next";
import { SectionStub } from "@/components/shells/SectionStub";

export const metadata: Metadata = { title: "Tools" };

export default function Page() {
  return (
    <SectionStub
      title="Tools"
      description="Journal, focus timer, routines and more."
      flag="tools"
      part={29}
      probe={(ds, userId) => ds.journal.list(userId)}
    />
  );
}
