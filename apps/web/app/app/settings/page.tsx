import type { Metadata } from "next";
import { SectionStub } from "@/components/shells/SectionStub";

export const metadata: Metadata = { title: "Settings" };

export default function Page() {
  return (
    <SectionStub
      title="Settings"
      description="Account, notifications and privacy."
      flag="settings"
      part={35}
      probe={(ds, userId) => ds.notifications.preferences(userId)}
    />
  );
}
