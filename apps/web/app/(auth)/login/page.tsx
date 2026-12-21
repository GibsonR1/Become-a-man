import type { Metadata } from "next";
import { SectionStub } from "@/components/shells/SectionStub";

export const metadata: Metadata = { title: "Log in" };

export default function Page() {
  return <SectionStub title="Log in" flag="auth" part={15} />;
}
