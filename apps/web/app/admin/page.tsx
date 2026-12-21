import type { Metadata } from "next";
import { SectionStub } from "@/components/shells/SectionStub";

export const metadata: Metadata = { title: "Overview" };

export default function Page() {
  return (
    <SectionStub
      title="Overview"
      description="Members, revenue and activity at a glance."
      flag="admin"
      part={37}
      probe={(ds, userId) => ds.admin.overview(userId)}
    />
  );
}
