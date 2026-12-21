import type { Metadata } from "next";
import { SectionStub } from "@/components/shells/SectionStub";

export const metadata: Metadata = { title: "Members" };

export default function Page() {
  return (
    <SectionStub
      title="Members"
      description="Find a member and see his plan and activity."
      flag="admin"
      part={37}
      probe={(ds, userId) => ds.admin.members(userId)}
    />
  );
}
