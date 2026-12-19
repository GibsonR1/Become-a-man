"use client";

import {
  Accordion,
  Button,
  ConfirmDialog,
  Dialog,
  DropdownMenu,
  FormField,
  IconButton,
  Input,
  Pagination,
  Popover,
  Sheet,
  Tabs,
  notify,
} from "@bam/ui";
import { Copy, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { Section } from "../Section";
import { Sample, Usage } from "./Usage";

export function OverlaysSection() {
  return (
    <>
      <Section
        id="overlays"
        title="Overlays"
        intro="Dialogs and sheets take focus until closed; menus and popovers stay next to what opened them."
      >
        <Usage
          use="Dialog for a short focused task; ConfirmDialog before anything destructive; Sheet for menus and filters on phones."
          avoid="Dialogs on top of dialogs, or a dialog for long reading (use a page)."
        />
        <div className="flex flex-wrap items-end gap-4" data-testid="overlay-triggers">
          <Sample label="dialog">
            <Dialog
              title="Add a habit"
              description="Keep it small enough to do on your worst day."
              trigger={<Button>Add habit</Button>}
              footer={
                <>
                  <Button variant="secondary">Cancel</Button>
                  <Button>Save habit</Button>
                </>
              }
            >
              <FormField label="Habit name" hint="For example: 20 pushups before breakfast.">
                <Input />
              </FormField>
            </Dialog>
          </Sample>
          <Sample label="alert (confirm)">
            <ConfirmDialog
              title="Delete this habit?"
              description="Its history goes too. This can't be undone."
              confirmLabel="Delete habit"
              onConfirm={() => notify.info("Habit deleted")}
              trigger={<Button variant="destructive">Delete habit</Button>}
            />
          </Sample>
          <Sample label="sheet: right">
            <Sheet
              side="right"
              title="Filters"
              description="Narrow the library."
              trigger={<Button variant="secondary">Open filters</Button>}
            >
              <p className="text-text-muted">Filter controls go here in the library (Part 22).</p>
            </Sheet>
          </Sample>
          <Sample label="sheet: left">
            <Sheet
              side="left"
              title="Sections"
              description="Jump to a part of the lesson."
              trigger={<Button variant="secondary">Open sections</Button>}
            >
              <p className="text-text-muted">Lesson outline.</p>
            </Sheet>
          </Sample>
          <Sample label="sheet: bottom (mobile menu)">
            <Sheet
              side="bottom"
              title="Menu"
              description="Go anywhere in the academy."
              trigger={<Button variant="secondary">Open menu</Button>}
            >
              <nav aria-label="Example menu">
                <ul className="flex flex-col">
                  {["Learn", "Library", "Coach", "Track", "Tools"].map((item) => (
                    <li key={item}>
                      <a
                        href="#overlays-title"
                        className="flex min-h-11 items-center rounded-md px-2 font-semibold text-text no-underline hover:bg-surface-raised"
                      >
                        {item}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </Sheet>
          </Sample>
          <Sample label="dropdown menu">
            <DropdownMenu
              trigger={
                <IconButton label="Habit actions" icon={<MoreHorizontal />} variant="secondary" />
              }
              items={[
                { label: "Edit", icon: <Pencil />, onSelect: () => notify.info("Edit") },
                { label: "Duplicate", icon: <Copy />, onSelect: () => notify.info("Duplicated") },
                { label: "Archive", onSelect: () => undefined, disabled: true },
                { type: "separator" },
                {
                  type: "group",
                  label: "Danger zone",
                  items: [
                    {
                      label: "Delete",
                      icon: <Trash2 />,
                      destructive: true,
                      onSelect: () => notify.info("Deleted"),
                    },
                  ],
                },
              ]}
            />
          </Sample>
          <Sample label="popover">
            <Popover label="How XP works" trigger={<Button variant="ghost">How XP works</Button>}>
              <p className="text-body-sm">Lessons give 20 XP, missions 30, a 7-day streak 50.</p>
            </Popover>
          </Sample>
        </div>
      </Section>

      <Section
        id="in-place"
        title="Tabs, accordion and pagination"
        intro="Switch views or reveal detail without leaving the page."
      >
        <Usage
          use="Tabs for 2 to 5 sibling views; accordion for FAQs and optional detail; pagination for long lists with real page links."
          avoid="Tabs that hide steps of a process (use a stepper), or an accordion for content everyone needs."
        />
        <div className="grid gap-8 md:grid-cols-2">
          <Tabs
            label="Time range"
            items={[
              {
                value: "week",
                label: "This week",
                content: <p className="text-text-muted">5 of 7 days kept.</p>,
              },
              {
                value: "month",
                label: "This month",
                content: <p className="text-text-muted">21 of 30 days kept.</p>,
              },
              {
                value: "year",
                label: "This year",
                content: <p className="text-text-muted">Not enough data yet.</p>,
                disabled: true,
              },
            ]}
          />
          <Tabs
            label="View"
            variant="pill"
            items={[
              {
                value: "list",
                label: "List",
                content: <p className="text-text-muted">List view.</p>,
              },
              {
                value: "grid",
                label: "Grid",
                content: <p className="text-text-muted">Grid view.</p>,
              },
            ]}
          />
          <Accordion
            items={[
              {
                value: "cancel",
                title: "Can I cancel any time?",
                content: "Yes. Two clicks in Settings, no calls, no forms.",
              },
              {
                value: "free",
                title: "What do I get for free?",
                content:
                  "The Foundation level of six starter tracks, the habit tracker and the journal.",
              },
            ]}
          />
          <Pagination page={3} pageCount={8} hrefFor={(p) => `#in-place-title-${String(p)}`} />
        </div>
      </Section>
    </>
  );
}
