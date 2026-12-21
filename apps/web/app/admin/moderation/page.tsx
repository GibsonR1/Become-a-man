import type { Metadata } from "next";
import { SectionStub } from "@/components/shells/SectionStub";

export const metadata: Metadata = { title: "Moderation" };

export default function Page() {
  return (
    <SectionStub
      title="Moderation"
      description="Reports from the brotherhood."
      flag="admin"
      part={38}
      probe={(ds, userId) => ds.admin.reports(userId)}
    />
  );
}
