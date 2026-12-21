"use client";

import {
  Button,
  Card,
  DataTable,
  EmptyState,
  ErrorState,
  LoadingState,
  Skeleton,
  type DataColumn,
} from "@bam/ui";
import { ListChecks } from "lucide-react";
import { Section } from "../Section";
import { Usage } from "./Usage";

interface Entry {
  readonly id: string;
  readonly date: string;
  readonly habit: string;
  readonly minutes: number;
}

const ENTRIES: Entry[] = [
  { id: "1", date: "2026-12-14", habit: "Morning run", minutes: 32 },
  { id: "2", date: "2026-12-15", habit: "Reading", minutes: 25 },
  { id: "3", date: "2026-12-16", habit: "Cold shower", minutes: 3 },
  { id: "4", date: "2026-12-17", habit: "Morning run", minutes: 41 },
  { id: "5", date: "2026-12-18", habit: "Reading", minutes: 30 },
];

const COLUMNS: DataColumn<Entry>[] = [
  { key: "date", header: "Date", cell: (r) => r.date, sortValue: (r) => r.date, nowrap: true },
  { key: "habit", header: "Habit", cell: (r) => r.habit, sortValue: (r) => r.habit },
  {
    key: "minutes",
    header: "Minutes",
    cell: (r) => r.minutes,
    sortValue: (r) => r.minutes,
    align: "end",
  },
];

const retry = () => new Promise<void>((resolve) => setTimeout(resolve, 800));

export function StatesSection() {
  return (
    <Section
      id="states"
      title="States"
      intro="Every screen has loading, empty and error states. Here they are side by side for a card, a list and a table."
    >
      <Usage
        use="Loading: skeletons shaped like the content. Empty: say what’s missing and the next step. Error: what happened and what to do; never blame the member."
        avoid="A blank screen, “No data”, or “An error occurred” with nothing to do next."
      />
      <div className="mb-10 grid gap-4 xl:grid-cols-3">
        <Card variant="outlined">
          <p className="mb-3 text-overline text-text-muted uppercase">Card · loading</p>
          <LoadingState
            label="Loading today's lesson"
            skeleton={
              <>
                <Skeleton shape="text" className="w-1/2" />
                <Skeleton shape="rect" />
              </>
            }
          />
        </Card>
        <Card variant="outlined">
          <p className="mb-3 text-overline text-text-muted uppercase">Card · empty</p>
          <EmptyState
            variant="compact"
            title="No lesson today."
            body="Pick a track to get your first lesson."
            action={<Button size="sm">Choose a track</Button>}
          />
        </Card>
        <Card variant="outlined">
          <p className="mb-3 text-overline text-text-muted uppercase">Card · error</p>
          <ErrorState variant="compact" onRetry={retry} />
        </Card>

        <Card variant="outlined">
          <p className="mb-3 text-overline text-text-muted uppercase">List · loading</p>
          <LoadingState
            label="Loading your habits"
            skeleton={
              <ul className="flex flex-col gap-3">
                {[1, 2, 3].map((i) => (
                  <li key={i} className="flex items-center gap-3">
                    <Skeleton shape="circle" className="size-6" />
                    <Skeleton shape="text" />
                  </li>
                ))}
              </ul>
            }
          />
        </Card>
        <Card variant="outlined">
          <p className="mb-3 text-overline text-text-muted uppercase">List · empty</p>
          <EmptyState
            variant="compact"
            icon={ListChecks}
            title="No habits yet."
            body="Add the one habit you’ll keep this week."
            action={<Button size="sm">Add a habit</Button>}
          />
        </Card>
        <Card variant="outlined">
          <p className="mb-3 text-overline text-text-muted uppercase">List · error</p>
          <ErrorState variant="compact" title="Habits didn't load" onRetry={retry} />
        </Card>
      </div>

      <div className="grid gap-8 xl:grid-cols-2">
        <div>
          <h3 className="mb-2 text-h4">Table · ready (sortable, paged)</h3>
          <DataTable
            caption="Habit log"
            columns={COLUMNS}
            rows={ENTRIES}
            rowKey={(r) => r.id}
            pageSize={3}
            empty={{ title: "No entries yet." }}
          />
        </div>
        <div>
          <h3 className="mb-2 text-h4">Table · ready (cards on phones)</h3>
          <DataTable
            caption="Habit log, card layout"
            columns={COLUMNS}
            rows={ENTRIES.slice(0, 2)}
            rowKey={(r) => r.id}
            mobile="cards"
            empty={{ title: "No entries yet." }}
          />
        </div>
        <div>
          <h3 className="mb-2 text-h4">Table · loading</h3>
          <DataTable
            caption="Habit log, loading"
            columns={COLUMNS}
            rows={[]}
            rowKey={(r) => r.id}
            loading
            pageSize={3}
            empty={{ title: "No entries yet." }}
          />
        </div>
        <div>
          <h3 className="mb-2 text-h4">Table · empty</h3>
          <DataTable
            caption="Habit log, empty"
            columns={COLUMNS}
            rows={[]}
            rowKey={(r) => r.id}
            empty={{
              title: "No entries yet.",
              body: "Tick a habit on Today and it shows up here.",
            }}
          />
        </div>
        <div>
          <h3 className="mb-2 text-h4">Table · error</h3>
          <DataTable
            caption="Habit log, error"
            columns={COLUMNS}
            rows={[]}
            rowKey={(r) => r.id}
            error={{ onRetry: retry }}
            empty={{ title: "No entries yet." }}
          />
        </div>
      </div>
    </Section>
  );
}
