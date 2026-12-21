import type { Metadata } from "next";
import { SectionStub } from "@/components/shells/SectionStub";

export const metadata: Metadata = { title: "Coupons" };

export default function Page() {
  return <SectionStub title="Coupons" description="Codes and promotions." flag="admin" part={37} />;
}
