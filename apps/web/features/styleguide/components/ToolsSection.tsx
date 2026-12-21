"use client";

import { CalculatorResult, TimerDisplay, TrackerRow } from "@bam/ui";
import { Section } from "../Section";
import { Usage } from "./Usage";

const noop = () => undefined;

export function ToolsSection() {
  return (
    <Section
      id="tools"
      title="Trackers and tools"
      intro="Logged entries, timers and calculator answers."
    >
      <h3 className="mb-2 text-h4">Tracker rows</h3>
      <Usage
        use="Entries in a tracker's history, newest first."
        avoid="Deleting without asking; delete always confirms."
      />
      <ul className="mb-10 flex flex-col gap-2">
        <li>
          <TrackerRow
            date="2026-12-18"
            metric="Sleep"
            value={7.5}
            unit="h"
            notes="In bed by 22:30. No phone in the room."
            onEdit={noop}
            onDelete={noop}
          />
        </li>
        <li>
          <TrackerRow
            date="2026-12-17"
            metric="Weight"
            value={82.4}
            unit="kg"
            onEdit={noop}
            onDelete={noop}
            state="editing"
          />
        </li>
        <li>
          <TrackerRow
            date="2026-12-16"
            metric="Pages read"
            value={32}
            unit="pages"
            notes="Meditations, book 2."
            onEdit={noop}
            onDelete={noop}
            state="deleting"
          />
        </li>
      </ul>

      <h3 className="mb-2 text-h4">Timers</h3>
      <Usage
        use="The focus timer (large) and routine steps (compact)."
        avoid="Announcing every second; it speaks at the start, halfway and done."
      />
      <div className="mb-10 grid gap-6 md:grid-cols-3">
        <div className="rounded-lg border border-border bg-surface p-5">
          <TimerDisplay seconds={1123} total={1500} running label="Focus block" />
        </div>
        <div className="rounded-lg border border-border bg-surface p-5">
          <TimerDisplay seconds={640} total={1500} running={false} label="Focus block" />
        </div>
        <div className="flex flex-col gap-4 rounded-lg border border-border bg-surface p-5">
          <TimerDisplay
            seconds={0}
            total={1500}
            running={false}
            label="Focus block"
            variant="compact"
          />
          <TimerDisplay seconds={45} total={120} running label="Cold shower" variant="compact" />
        </div>
      </div>

      <h3 className="mb-2 text-h4">Calculator results</h3>
      <Usage
        use="The answer panel beside a calculator form."
        avoid="Numbers without labels or units."
      />
      <div className="grid gap-4 md:grid-cols-2">
        <CalculatorResult
          title="Your daily targets"
          items={[
            { label: "Calories", value: "2,650 kcal", hint: "To hold your weight" },
            { label: "Protein", value: "165 g", hint: "2 g per kg of body weight" },
            { label: "Carbohydrate", value: "300 g" },
            { label: "Fat", value: "85 g" },
          ]}
        />
        <CalculatorResult title="Your savings in 10 years" items={[]} />
      </div>
    </Section>
  );
}
