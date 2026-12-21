import { Card, HexagonChart, ProgressRing, StatTile, type PillarScores } from "@bam/ui";
import { BookOpen, Dumbbell, Moon, Scale } from "lucide-react";
import { Section } from "../Section";
import { Sample, Usage } from "./Usage";

// Example data for the styleguide only. Real scores come from @bam/core scoring (Part 08).
const THIS_WEEK: PillarScores = {
  mind: 64,
  strength: 72,
  character: 81,
  connection: 38,
  mission: 55,
  spirit: 60,
};
const LAST_WEEK: PillarScores = {
  mind: 58,
  strength: 70,
  character: 74,
  connection: 41,
  mission: 49,
  spirit: 57,
};

export function ProgressSection() {
  return (
    <Section
      id="progress"
      title="Progress"
      intro="Progress is always visible. Every chart has a text description and a table, and every change says which way it went in words."
    >
      <h3 className="mb-2 text-h4">Man Score hexagon</h3>
      <Usage
        use="The member's six pillar scores: full size on the dashboard and profile, mini in cards and widgets."
        avoid="More than one comparison polygon, or the mini size where the member needs the numbers (use md with labels)."
      />
      <div className="mb-10 grid gap-4 md:grid-cols-2" data-testid="hexagon-samples">
        <Card>
          <h4 className="mb-2 font-semibold">This week, weakest marked</h4>
          <HexagonChart scores={THIS_WEEK} highlightWeakest />
        </Card>
        <Card>
          <h4 className="mb-2 font-semibold">Compared with last week</h4>
          <HexagonChart scores={THIS_WEEK} compare={LAST_WEEK} />
        </Card>
        <Card>
          <h4 className="mb-2 font-semibold">Before onboarding</h4>
          <HexagonChart scores={null} />
        </Card>
        <Card>
          <h4 className="mb-4 font-semibold">Mini (64, 80 and 96 px)</h4>
          <div className="flex flex-wrap items-end gap-6">
            <Sample label="64 px">
              <HexagonChart scores={THIS_WEEK} size="mini" miniPx={64} />
            </Sample>
            <Sample label="80 px">
              <HexagonChart scores={THIS_WEEK} size="mini" />
            </Sample>
            <Sample label="96 px">
              <HexagonChart scores={THIS_WEEK} size="mini" miniPx={96} />
            </Sample>
            <Sample label="Mini, no scores yet">
              <HexagonChart scores={null} size="mini" />
            </Sample>
          </div>
        </Card>
        <Card className="md:col-span-2">
          <h4 className="mb-2 font-semibold">Large</h4>
          <HexagonChart scores={THIS_WEEK} size="lg" highlightWeakest />
        </Card>
      </div>

      <h3 className="mb-2 text-h4">Progress rings</h3>
      <Usage
        use="A share of something small and countable: today's missions, a week of habits."
        avoid="Rings for open-ended numbers (use a stat tile) or long lists of rings side by side."
      />
      <div className="mb-10 flex flex-wrap items-end gap-8">
        <Sample label="Small, 0%">
          <ProgressRing value={0} label="Habits today" size="sm" />
        </Sample>
        <Sample label="Medium, partial">
          <ProgressRing value={60} label="Today's missions" valueText="3 of 5 done" />
        </Sample>
        <Sample label="Medium, steel">
          <ProgressRing value={45} label="Reading goal" tone="steel" />
        </Sample>
        <Sample label="Large, centre label">
          <ProgressRing value={80} label="Week 4 of 5" valueText="Week 4 of 5" size="lg">
            4/5
          </ProgressRing>
        </Sample>
        <Sample label="Large, complete">
          <ProgressRing value={100} label="7-Day Reset" size="lg" />
        </Sample>
      </div>

      <h3 className="mb-2 text-h4">Stat tiles</h3>
      <Usage
        use="One number that matters, with its change over a named period."
        avoid="A change shown by colour alone, or a tile with no period (+3 since when?)."
      />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatTile
          label="Workouts"
          value={12}
          icon={Dumbbell}
          delta={{ value: 3, period: "this week" }}
          href="#progress-title"
        />
        <StatTile
          label="Weight"
          value="82.4 kg"
          icon={Scale}
          delta={{ value: -1.2, period: "this month", goodDirection: "down" }}
        />
        <StatTile
          label="Pages read"
          value={140}
          icon={BookOpen}
          delta={{ value: -35, period: "vs last week" }}
        />
        <StatTile
          label="Sleep"
          value="7.1 h"
          icon={Moon}
          delta={{ value: 0, period: "this week" }}
        />
        <StatTile label="Workouts" loading />
        <StatTile label="Cold showers" value={9} variant="compact" />
      </div>
    </Section>
  );
}
