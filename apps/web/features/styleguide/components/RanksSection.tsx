"use client";

import { PILLAR_KEYS, RANK_KEYS, type PillarKey } from "@bam/core";
import {
  BadgeMedal,
  Card,
  PillarChip,
  RankBadge,
  StreakFlame,
  XPBar,
  type RankThreshold,
} from "@bam/ui";
import { Dumbbell, HandCoins, Handshake, Trophy } from "lucide-react";
import { useState } from "react";
import { Section } from "../Section";
import { Sample, Usage } from "./Usage";

// The draft thresholds from docs/QUESTIONS.md Q04, for the styleguide only. The real
// constants arrive with the XP rules in @bam/core (Part 08).
const THRESHOLDS: RankThreshold[] = [
  { rank: "recruit", xp: 0 },
  { rank: "initiate", xp: 500 },
  { rank: "warrior", xp: 1500 },
  { rank: "builder", xp: 4000 },
  { rank: "leader", xp: 9000 },
  { rank: "patriarch", xp: 18000 },
];

function PillarFilter() {
  const [selected, setSelected] = useState<ReadonlySet<PillarKey>>(new Set(["mind", "strength"]));
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by pillar">
      {PILLAR_KEYS.map((pillar) => (
        <PillarChip
          key={pillar}
          pillar={pillar}
          selected={selected.has(pillar)}
          disabled={pillar === "spirit"}
          onSelectedChange={(on) => {
            setSelected((current) => {
              const next = new Set(current);
              if (on) next.add(pillar);
              else next.delete(pillar);
              return next;
            });
          }}
        />
      ))}
    </div>
  );
}

export function RanksSection() {
  return (
    <Section
      id="ranks"
      title="Ranks, streaks and badges"
      intro="Growth he can see: ranks earned with XP, streaks kept day by day, badges for milestones. Locked and at-risk states always say so in words."
    >
      <h3 className="mb-2 text-h4">Ranks</h3>
      <Usage
        use="The rank ladder on the profile, the current rank next to XP, and rank-up moments."
        avoid="Calling a rank by its name alone where it could mean a level (say “Builder rank”)."
      />
      <ul className="mb-6 grid grid-cols-3 gap-6 md:grid-cols-6" aria-label="All six ranks">
        {RANK_KEYS.map((rank, index) => (
          <li key={rank} className="flex justify-center">
            <RankBadge
              rank={rank}
              state={index === 2 ? "current" : index > 2 ? "locked" : "earned"}
            />
          </li>
        ))}
      </ul>
      <div className="mb-10 flex flex-wrap items-end gap-8">
        <Sample label="Small, no name">
          <RankBadge rank="leader" size="sm" showName={false} />
        </Sample>
        <Sample label="Medium">
          <RankBadge rank="builder" />
        </Sample>
        <Sample label="Large">
          <RankBadge rank="patriarch" size="lg" />
        </Sample>
      </div>

      <h3 className="mb-2 text-h4">XP bar</h3>
      <Usage
        use="XP toward the next rank, under the rank badge."
        avoid="Showing XP without the next rank's name; he should always know what he is working toward."
      />
      <div className="mb-10 grid gap-6 md:grid-cols-2">
        <XPBar xp={1240} thresholds={THRESHOLDS} />
        <XPBar xp={1420} thresholds={THRESHOLDS} />
        <XPBar xp={6100} thresholds={THRESHOLDS} variant="compact" />
        <XPBar xp={18650} thresholds={THRESHOLDS} />
      </div>

      <h3 className="mb-2 text-h4">Streaks</h3>
      <Usage
        use="Current and best streak for check-ins, workouts, reading and prayer or meditation."
        avoid="Shaming a broken streak. Point to today instead."
      />
      <div className="mb-10 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card>
          <StreakFlame current={12} best={30} label="Check-in streak" />
        </Card>
        <Card>
          <StreakFlame current={12} best={30} atRisk label="Workout streak" />
        </Card>
        <Card>
          <StreakFlame current={0} best={21} label="Reading streak" />
        </Card>
        <Card>
          <StreakFlame current={1} best={9} size="sm" label="Meditation streak" />
        </Card>
      </div>

      <h3 className="mb-2 text-h4">Badges</h3>
      <Usage
        use="Milestones such as 30-Day Discipline or First Approach, earned or still to earn."
        avoid="A locked badge with no hint of what it takes."
      />
      <ul className="mb-10 flex flex-wrap gap-6" aria-label="Example badges">
        <li>
          <BadgeMedal title="First Approach" icon={Handshake} earnedAt="2026-12-19" isNew />
        </li>
        <li>
          <BadgeMedal title="30-Day Discipline" icon={Trophy} earnedAt="2026-11-28" />
        </li>
        <li>
          <BadgeMedal title="1,000 Pushups" icon={Dumbbell} requirement="Log 1,000 pushups" />
        </li>
        <li>
          <BadgeMedal title="Debt Free" icon={HandCoins} requirement="Log a zero debt balance" />
        </li>
      </ul>

      <h3 className="mb-2 text-h4">Pillar chips</h3>
      <Usage
        use="A pillar label on lessons and habits, or a filter toggle in lists."
        avoid="The colour dot on its own; the icon and name always go with it."
      />
      <div className="mb-4 flex flex-wrap gap-2">
        {PILLAR_KEYS.map((pillar) => (
          <PillarChip key={pillar} pillar={pillar} />
        ))}
      </div>
      <PillarFilter />
    </Section>
  );
}
