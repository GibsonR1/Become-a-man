import type { Metadata } from "next";
import { SectionStub } from "@/components/shells/SectionStub";

export const metadata: Metadata = { title: "Profile" };

export default function Page() {
  return (
    <SectionStub
      title="Profile"
      description="Your rank, badges and Man Profile."
      flag="profile"
      part={35}
      probe={(ds, userId) => ds.profiles.get(userId)}
    />
  );
}
