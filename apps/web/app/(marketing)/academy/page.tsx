import type { Metadata } from "next";
import { SectionStub } from "@/components/shells/SectionStub";

export const metadata: Metadata = { title: "Academy" };

export default function Page() {
  return (
    <div className="mx-auto max-w-[75rem] px-4 py-10 md:px-6 xl:px-8">
      <SectionStub
        title="Academy"
        description="Six pillars and every track."
        flag="marketing"
        part={11}
      />
    </div>
  );
}
