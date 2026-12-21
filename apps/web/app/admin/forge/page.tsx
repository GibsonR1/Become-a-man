import type { Metadata } from "next";
import { SectionStub } from "@/components/shells/SectionStub";

export const metadata: Metadata = { title: "Forge applications" };

export default function Page() {
  return (
    <SectionStub
      title="Forge applications"
      description="Every application, from new to accepted."
      flag="admin"
      part={38}
      probe={(ds, userId) => ds.admin.applications(userId)}
    />
  );
}
