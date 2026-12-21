"use client";

import { ConfirmDialog, Emblem, SkipLink } from "@bam/ui";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";

/** Onboarding: no navigation, just the emblem, the step's progress and a confirmed Exit. */
export function OnboardingShell({ children }: { readonly children: ReactNode }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  return (
    <div className="flex min-h-dvh flex-col" data-shell="onboarding">
      <SkipLink />
      <header className="flex h-16 items-center justify-between border-b border-border px-4 md:px-6">
        <Emblem size={28} title="Become-A-Man" />
        <button
          type="button"
          onClick={() => {
            setConfirming(true);
          }}
          className="inline-flex min-h-11 cursor-pointer items-center rounded-sm px-2 font-semibold text-text-muted hover:text-text"
        >
          Exit
        </button>
      </header>
      <main
        id="main"
        tabIndex={-1}
        className="mx-auto w-full max-w-xl flex-1 px-4 py-8 focus:outline-none md:px-6"
      >
        {children}
      </main>
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title="Leave your Man Profile?"
        description="You can come back and finish your profile any time."
        confirmLabel="Exit for now"
        cancelLabel="Keep going"
        onConfirm={() => {
          router.push("/");
        }}
      />
    </div>
  );
}
