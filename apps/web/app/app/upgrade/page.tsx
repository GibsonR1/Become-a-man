import type { Metadata } from "next";
import { SectionStub } from "@/components/shells/SectionStub";

export const metadata: Metadata = { title: "Upgrade" };

export default function Page() {
  return (
    <SectionStub
      title="Upgrade"
      description="What you gain at each level."
      flag="billing"
      part={36}
      probe={(ds, userId) => ds.billing.subscription(userId)}
    />
  );
}
