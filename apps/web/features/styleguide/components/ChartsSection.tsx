"use client";

import { Card, notify } from "@bam/ui";
import { BarChart30, LineChart30, type MetricPoint } from "@bam/ui/patterns/MetricChart";
import { Section } from "../Section";
import { Usage } from "./Usage";

function days(values: readonly number[]): MetricPoint[] {
  // 30 days ending 19 Dec 2026, fixed so screenshots and tests never drift.
  const end = Date.UTC(2026, 11, 19);
  return values.map((value, i) => ({
    date: new Date(end - (values.length - 1 - i) * 86_400_000).toISOString().slice(0, 10),
    value,
  }));
}

const SLEEP = days([
  6.5, 6.8, 7, 6.2, 7.4, 7.8, 8, 6.9, 7.1, 7.3, 6.4, 6.8, 7.5, 7.9, 8.1, 7.2, 6.9, 7, 7.4, 7.6, 6.6,
  7.1, 7.8, 8.2, 7.4, 7, 7.3, 7.7, 7.9, 7.5,
]);
const PAGES = days([
  10, 25, 0, 30, 15, 20, 40, 12, 0, 22, 18, 35, 28, 10, 0, 20, 25, 30, 15, 45, 20, 10, 0, 25, 30,
  18, 22, 35, 40, 30,
]);

export function ChartsSection() {
  return (
    <Section
      id="charts"
      title="Charts"
      intro="Thirty days of one measure. Focus a chart and use the arrow keys to read each day; View data opens the same numbers as a table."
    >
      <Usage
        use="Lines for measures that change continuously (sleep, weight); bars for daily counts (pages, steps)."
        avoid="Two measures on one chart with two scales. Use two charts."
      />
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <LineChart30
            label="Sleep"
            summary="Sleep averaged 7.3 hours over the last 30 days, and was at or above the 7.5 hour goal on 11 nights."
            series={SLEEP}
            unit="h"
            goal={7.5}
          />
        </Card>
        <Card>
          <BarChart30
            label="Pages read"
            summary="You read 630 pages in the last 30 days, 21 a day on average, with 4 days at zero."
            series={PAGES}
            unit="pages"
          />
        </Card>
        <Card>
          <LineChart30 label="Weight" summary="" series={[]} unit="kg" />
        </Card>
        <Card>
          <BarChart30 label="Steps" summary="" series={PAGES} unit="steps" status="loading" />
        </Card>
        <Card className="md:col-span-2">
          <LineChart30
            label="Water"
            summary=""
            series={SLEEP}
            unit="l"
            status="error"
            onRetry={() => {
              notify.info("This is the styleguide, so there is nothing to reload.");
            }}
          />
        </Card>
      </div>
    </Section>
  );
}
