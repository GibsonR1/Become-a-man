import type { Metadata } from "next";
import { SectionStub } from "@/components/shells/SectionStub";

export const metadata: Metadata = { title: "Join free" };

export default function Page() {
  return <SectionStub title="Join free" flag="auth" part={15} />;
}
