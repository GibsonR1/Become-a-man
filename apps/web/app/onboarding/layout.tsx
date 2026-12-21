import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { OnboardingShell } from "@/components/shells/OnboardingShell";
import { requireUser } from "@/lib/session";

/** Onboarding is for signed-in members who haven't finished their Man Profile. */
export default async function OnboardingLayout({ children }: Readonly<{ children: ReactNode }>) {
  const session = await requireUser();
  if (session.onboarded) redirect("/app");
  return <OnboardingShell>{children}</OnboardingShell>;
}
