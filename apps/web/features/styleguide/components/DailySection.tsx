"use client";

import {
  HabitGrid,
  HabitTick,
  MissionCard,
  notify,
  type HabitGridDay,
  type MissionStatus,
} from "@bam/ui";
import { useState } from "react";
import { Section } from "../Section";
import { Sample, Usage } from "./Usage";

const MISSION = {
  title: "Start one conversation with a stranger",
  pillar: "connection",
  source: "From lesson: Opening lines",
  xp: 30,
} as const;

// A fixed week so screenshots never drift: "today" is Friday 18 December 2026.
const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const WEEK: HabitGridDay[] = WEEKDAYS.map((day, i) => ({
  date: `2026-12-${String(14 + i)}`,
  short: day.slice(0, 3),
  label: `${day} ${String(14 + i)} December`,
  future: 14 + i > 18,
}));
const MONTH: HabitGridDay[] = Array.from({ length: 31 }, (_, i) => ({
  date: `2026-12-${String(i + 1).padStart(2, "0")}`,
  short: String(i + 1),
  label: `${String(i + 1)} December`,
  future: i + 1 > 18,
}));
const HABITS = [
  { id: "read", name: "Read 20 pages" },
  { id: "train", name: "Train" },
  { id: "phone", name: "No phone after 22:00" },
];

function useTicks(initial: readonly string[]) {
  const [done, setDone] = useState<ReadonlySet<string>>(new Set(initial));
  return {
    isDone: (habit: string, date: string) => done.has(`${habit}:${date}`),
    onToggle: (habit: string, date: string, on: boolean) => {
      setDone((current) => {
        const next = new Set(current);
        if (on) next.add(`${habit}:${date}`);
        else next.delete(`${habit}:${date}`);
        return next;
      });
    },
  };
}

function LiveMission() {
  const [status, setStatus] = useState<MissionStatus>("pending");
  return (
    <MissionCard
      mission={MISSION}
      status={status}
      onDone={() => {
        setStatus("done");
        notify.xp(30, "Mission done");
      }}
      onSkip={() => {
        setStatus("skipped");
      }}
      onUndo={() => {
        setStatus("pending");
      }}
    />
  );
}

export function DailySection() {
  const week = useTicks([
    "read:2026-12-14",
    "read:2026-12-15",
    "train:2026-12-15",
    "phone:2026-12-16",
    "read:2026-12-17",
  ]);
  const month = useTicks([
    "read:2026-12-01",
    "read:2026-12-02",
    "train:2026-12-03",
    "read:2026-12-10",
    "phone:2026-12-12",
  ]);
  const [ticked, setTicked] = useState(true);

  return (
    <Section
      id="daily"
      title="Missions and habits"
      intro="The daily loop. Ticks spring in, missions draw a check; with reduced motion they simply change."
    >
      <h3 className="mb-2 text-h4">Mission cards</h3>
      <Usage
        use="Today's missions. Done draws a check and the parent shows the XP toast; Skip can be undone."
        avoid="More than three missions on screen at once."
      />
      <div className="mb-10 flex flex-col gap-3" data-testid="mission-samples">
        <LiveMission />
        <MissionCard
          mission={{
            ...MISSION,
            title: "Train for 30 minutes",
            pillar: "strength",
            source: "From the 7-Day Reset, day 3",
          }}
          status="done"
          onDone={() => undefined}
          onSkip={() => undefined}
        />
        <MissionCard
          mission={{ ...MISSION, title: "Write tomorrow's top three", pillar: "mission" }}
          status="skipped"
          onDone={() => undefined}
          onSkip={() => undefined}
          onUndo={() => undefined}
        />
        <MissionCard
          mission={{
            ...MISSION,
            title: "Call your father",
            pillar: "connection",
            source: "From your weekly review",
          }}
          status="overdue"
          onDone={() => undefined}
          onSkip={() => undefined}
        />
        <MissionCard
          mission={null}
          status="pending"
          onDone={() => undefined}
          onSkip={() => undefined}
        />
      </div>

      <h3 className="mb-2 text-h4">Habit ticks</h3>
      <Usage
        use="One-tap habit checks: a 44 px toggle with the habit and day in its name."
        avoid="Ticking future days; the tick explains why it can't."
      />
      <div className="mb-10 flex flex-wrap items-end gap-6">
        <Sample label="Toggle me">
          <HabitTick
            habit="Read 20 pages"
            dayLabel="Friday 18 December"
            done={ticked}
            onToggle={setTicked}
          />
        </Sample>
        <Sample label="Not done">
          <HabitTick
            habit="Train"
            dayLabel="Friday 18 December"
            done={false}
            onToggle={() => undefined}
          />
        </Sample>
        <Sample label="Future day">
          <HabitTick
            habit="Train"
            dayLabel="Saturday 19 December"
            done={false}
            onToggle={() => undefined}
            disabledReason="You can tick this on the day."
          />
        </Sample>
        <Sample label="Saving">
          <HabitTick
            habit="Train"
            dayLabel="Friday 18 December"
            done={false}
            onToggle={() => undefined}
            saving
          />
        </Sample>
        <Sample label="Small (month grid)">
          <HabitTick
            habit="Train"
            dayLabel="Friday 18 December"
            done
            onToggle={() => undefined}
            size="sm"
          />
        </Sample>
      </div>

      <h3 className="mb-2 text-h4">Habit grid</h3>
      <Usage
        use="The habit tracker's week and month views. Arrow keys move between days and habits."
        avoid="A grid without row and column headers."
      />
      <div className="mb-6" data-testid="habit-grid-week">
        <HabitGrid caption="Habits, week of 14 December" habits={HABITS} days={WEEK} {...week} />
      </div>
      <HabitGrid caption="Habits, December" habits={HABITS} days={MONTH} view="month" {...month} />
    </Section>
  );
}
