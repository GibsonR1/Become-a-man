"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { cn } from "../lib/cn";
import { HabitTick } from "./HabitTick";

export interface HabitGridHabit {
  readonly id: string;
  readonly name: string;
}

export interface HabitGridDay {
  /** ISO date, for example "2026-12-14". */
  readonly date: string;
  /** Column header, for example "Mon" or "14". */
  readonly short: string;
  /** In words for the tick's label, for example "Monday 14 December". */
  readonly label: string;
  /** Future days can't be ticked yet. */
  readonly future?: boolean;
}

export interface HabitGridProps {
  /** Names the table, for example "Habits, week of 14 December". */
  readonly caption: string;
  readonly habits: readonly HabitGridHabit[];
  readonly days: readonly HabitGridDay[];
  readonly isDone: (habitId: string, date: string) => boolean;
  readonly onToggle: (habitId: string, date: string, done: boolean) => void;
  readonly isSaving?: (habitId: string, date: string) => boolean;
  readonly view?: "week" | "month";
  readonly className?: string;
}

/**
 * Habits × days as a real table (row and column headers). One cell is in the tab order;
 * arrow keys move between cells, Home and End jump to the row's ends.
 */
export function HabitGrid({
  caption,
  habits,
  days,
  isDone,
  onToggle,
  isSaving,
  view = "week",
  className,
}: HabitGridProps) {
  const [active, setActive] = useState<[number, number]>([0, 0]);
  const cells = useRef(new Map<string, HTMLButtonElement>());

  function move(event: KeyboardEvent<HTMLButtonElement>, row: number, col: number) {
    const last = { row: habits.length - 1, col: days.length - 1 };
    let next: [number, number] | null = null;
    if (event.key === "ArrowRight") next = [row, Math.min(col + 1, last.col)];
    else if (event.key === "ArrowLeft") next = [row, Math.max(col - 1, 0)];
    else if (event.key === "ArrowDown") next = [Math.min(row + 1, last.row), col];
    else if (event.key === "ArrowUp") next = [Math.max(row - 1, 0), col];
    else if (event.key === "Home") next = [row, 0];
    else if (event.key === "End") next = [row, last.col];
    if (!next) return;
    event.preventDefault();
    setActive(next);
    cells.current.get(`${String(next[0])}:${String(next[1])}`)?.focus();
  }

  const month = view === "month";
  return (
    <div className={cn("w-full overflow-x-auto", className)}>
      <table className="border-separate border-spacing-1 text-left">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            <th
              scope="col"
              className="sticky left-0 z-10 min-w-32 bg-bg pr-2 text-body-sm font-semibold text-text-muted"
            >
              Habit
            </th>
            {days.map((day) => (
              <th
                key={day.date}
                scope="col"
                className={cn(
                  "text-center text-caption font-semibold text-text-muted",
                  month ? "min-w-8" : "min-w-11",
                )}
              >
                <abbr title={day.label} className="no-underline">
                  {day.short}
                </abbr>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {habits.map((habit, row) => (
            <tr key={habit.id}>
              <th
                scope="row"
                className="sticky left-0 z-10 bg-bg pr-2 text-body-sm font-semibold text-text"
              >
                {habit.name}
              </th>
              {days.map((day, col) => {
                const isActive = active[0] === row && active[1] === col;
                return (
                  <td key={day.date} className="p-0 text-center">
                    <HabitTick
                      ref={(node) => {
                        const key = `${String(row)}:${String(col)}`;
                        if (node) cells.current.set(key, node);
                        else cells.current.delete(key);
                      }}
                      habit={habit.name}
                      dayLabel={day.label}
                      done={isDone(habit.id, day.date)}
                      saving={isSaving?.(habit.id, day.date) ?? false}
                      {...(day.future ? { disabledReason: "You can tick this on the day." } : {})}
                      size={month ? "sm" : "md"}
                      tabIndex={isActive ? 0 : -1}
                      onFocus={() => {
                        setActive([row, col]);
                      }}
                      onKeyDown={(event) => {
                        move(event, row, col);
                      }}
                      onToggle={(done) => {
                        onToggle(habit.id, day.date, done);
                      }}
                    />
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
