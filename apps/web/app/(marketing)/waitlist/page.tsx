import type { Metadata } from "next";
import { SectionStub } from "@/components/shells/SectionStub";

export const metadata: Metadata = { title: "Join the waitlist" };

export default function Page() {
  return (
    <div className="mx-auto max-w-[75rem] px-4 py-10 md:px-6 xl:px-8">
      <SectionStub
        title="Join the waitlist"
        description="Be first in when the doors open."
        flag="waitlist"
        part={14}
      />
    </div>
  );
}
