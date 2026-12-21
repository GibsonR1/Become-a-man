import type { Metadata } from "next";
import { SectionStub } from "@/components/shells/SectionStub";

export const metadata: Metadata = { title: "Forge" };

export default function Page() {
  return (
    <div className="mx-auto max-w-[75rem] px-4 py-10 md:px-6 xl:px-8">
      <SectionStub
        title="Forge"
        description="Twelve weeks of coaching, by application."
        flag="marketing"
        part={12}
      />
    </div>
  );
}
