import type { Metadata } from "next";
import { SectionStub } from "@/components/shells/SectionStub";

export const metadata: Metadata = { title: "Notifications" };

export default function Page() {
  return (
    <SectionStub
      title="Notifications"
      description="Reminders, reviews and badges."
      flag="notifications"
      part={39}
      probe={(ds, userId) => ds.notifications.list(userId)}
    />
  );
}
