"use client";

import { Button, FormField, Select } from "@bam/ui";
import { cn } from "@bam/ui/lib/cn";
import { RotateCcw, Wrench, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

const DEV_PERSONAS = ["signed-out", "new", "free", "core", "pro", "forge", "admin"] as const;
const DEV_SCENARIOS = ["default", "empty", "error", "slow", "limit"] as const;

export interface DevToolbarProps {
  readonly persona: (typeof DEV_PERSONAS)[number];
  readonly scenario: (typeof DEV_SCENARIOS)[number];
}

const PERSONA_LABELS: Record<(typeof DEV_PERSONAS)[number], string> = {
  "signed-out": "Signed out",
  new: "New (not onboarded)",
  free: "Free · Marcus",
  core: "Core · James",
  pro: "Pro · Daniel",
  forge: "Forge · Thomas",
  admin: "Admin · Gibson",
};

/**
 * Mock mode only, never in production (the root layout checks devRoutesEnabled): switch
 * persona and scenario, or reset this browser's store. Axe scans skip `[data-devtoolbar]`
 * because it is a developer tool, not part of the product (e2e/utils/axe.ts).
 */
export function DevToolbar({
  persona: initialPersona,
  scenario: initialScenario,
}: DevToolbarProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [persona, setPersona] = useState(initialPersona);
  const [scenario, setScenario] = useState(initialScenario);
  const [status, setStatus] = useState("");
  const [pending, startTransition] = useTransition();

  const apply = (nextPersona: string, nextScenario: string) => {
    startTransition(async () => {
      const response = await fetch("/api/dev/persona", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ persona: nextPersona, scenario: nextScenario }),
      });
      setStatus(response.ok ? "Switched." : "Couldn't switch.");
      router.refresh();
    });
  };

  return (
    <div data-devtoolbar className="fixed bottom-20 left-3 z-(--z-toast) lg:bottom-4">
      {open ? (
        <section
          aria-label="Developer tools"
          className="flex w-72 flex-col gap-3 rounded-lg border border-border bg-surface-raised p-4 shadow-popover"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-sans text-body font-semibold tracking-normal normal-case">
              Mock data
            </h2>
            <button
              type="button"
              aria-label="Close developer tools"
              onClick={() => {
                setOpen(false);
              }}
              className="grid size-9 cursor-pointer place-items-center rounded-md hover:bg-surface"
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          </div>
          <FormField label="Persona">
            <Select
              value={persona}
              onValueChange={(value) => {
                const next = DEV_PERSONAS.find((key) => key === value) ?? "signed-out";
                setPersona(next);
                apply(next, scenario);
              }}
              options={DEV_PERSONAS.map((value) => ({ value, label: PERSONA_LABELS[value] }))}
            />
          </FormField>
          <FormField label="Scenario">
            <Select
              value={scenario}
              onValueChange={(value) => {
                const next = DEV_SCENARIOS.find((key) => key === value) ?? "default";
                setScenario(next);
                apply(persona, next);
              }}
              options={DEV_SCENARIOS.map((value) => ({ value, label: value }))}
            />
          </FormField>
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<RotateCcw aria-hidden="true" />}
            loading={pending}
            onClick={() => {
              startTransition(async () => {
                const response = await fetch("/api/dev/reset", { method: "POST" });
                setStatus(response.ok ? "Mock data reset." : "Couldn't reset.");
                router.refresh();
              });
            }}
          >
            Reset mock data
          </Button>
          <p role="status" className="text-body-sm text-text-muted">
            {status}
          </p>
        </section>
      ) : (
        <button
          type="button"
          aria-label={`Developer tools: ${PERSONA_LABELS[persona]}, ${scenario}`}
          onClick={() => {
            setOpen(true);
          }}
          className={cn(
            "flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-border bg-surface-raised px-4 text-body-sm font-semibold shadow-popover",
          )}
        >
          <Wrench aria-hidden="true" className="size-4" />
          {PERSONA_LABELS[persona]} · {scenario}
        </button>
      )}
    </div>
  );
}
