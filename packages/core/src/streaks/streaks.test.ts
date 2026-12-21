import { describe, expect, it } from "vitest";
import { addDays, dayRange, daysBetween, isoWeekday, localDay, weekStart } from "../dates";
import { bestStreak, currentStreak, streakSummary } from ".";

describe("dates (Q30)", () => {
  it("finds the local day in a non-UTC time zone", () => {
    const instant = new Date("2026-12-18T11:30:00Z");
    expect(localDay(instant, "UTC")).toBe("2026-12-18");
    expect(localDay(instant, "Pacific/Auckland")).toBe("2026-12-19");
    expect(localDay(new Date("2026-12-18T03:00:00Z"), "America/Los_Angeles")).toBe("2026-12-17");
  });

  it("ends a day at local midnight", () => {
    // 23:59 and 00:00 in London (GMT in December).
    expect(localDay(new Date("2026-12-18T23:59:00Z"), "Europe/London")).toBe("2026-12-18");
    expect(localDay(new Date("2026-12-19T00:00:00Z"), "Europe/London")).toBe("2026-12-19");
    // 23:30 local in New York is already tomorrow in UTC.
    expect(localDay(new Date("2026-12-19T04:30:00Z"), "America/New_York")).toBe("2026-12-18");
  });

  it("handles DST changes", () => {
    // US spring forward, 8 March 2026: 01:59 EST then 03:00 EDT.
    expect(localDay(new Date("2026-03-08T06:59:00Z"), "America/New_York")).toBe("2026-03-08");
    expect(localDay(new Date("2026-03-09T03:59:00Z"), "America/New_York")).toBe("2026-03-08");
    expect(localDay(new Date("2026-03-09T04:00:00Z"), "America/New_York")).toBe("2026-03-09");
    // UK clocks go back, 25 October 2026.
    expect(localDay(new Date("2026-10-25T23:30:00Z"), "Europe/London")).toBe("2026-10-25");
    // Calendar arithmetic ignores clock changes.
    expect(addDays("2026-03-07", 2)).toBe("2026-03-09");
    expect(daysBetween("2026-10-24", "2026-10-27")).toBe(3);
  });

  it("starts weeks on Monday in the member's time zone", () => {
    expect(isoWeekday("2026-12-14")).toBe(1);
    expect(isoWeekday("2026-12-20")).toBe(7);
    expect(weekStart(new Date("2026-12-20T12:00:00Z"), "UTC")).toBe("2026-12-14");
    // Sunday evening in LA, Monday morning in UTC: still last week in LA.
    expect(weekStart(new Date("2026-12-21T05:00:00Z"), "America/Los_Angeles")).toBe("2026-12-14");
    expect(weekStart(new Date("2026-12-21T05:00:00Z"), "UTC")).toBe("2026-12-21");
  });

  it("lists a range of days", () => {
    expect(dayRange("2026-12-30", "2027-01-02")).toEqual([
      "2026-12-30",
      "2026-12-31",
      "2027-01-01",
      "2027-01-02",
    ]);
  });
});

describe("streaks (Q30)", () => {
  const days = [
    "2026-12-10",
    "2026-12-11",
    "2026-12-12",
    "2026-12-15",
    "2026-12-16",
    "2026-12-17",
    "2026-12-18",
  ];
  const friday = new Date("2026-12-18T20:00:00Z");

  it("counts back from today when today is logged", () => {
    expect(currentStreak(days, friday, "UTC")).toBe(4);
    expect(streakSummary(days, friday, "UTC")).toEqual({
      current: 4,
      best: 4,
      loggedToday: true,
      atRisk: false,
    });
  });

  it("is alive but at risk when only yesterday is logged", () => {
    const saturday = new Date("2026-12-19T09:00:00Z");
    expect(streakSummary(days, saturday, "UTC")).toEqual({
      current: 4,
      best: 4,
      loggedToday: false,
      atRisk: true,
    });
  });

  it("is broken after a missed day", () => {
    const sunday = new Date("2026-12-20T09:00:00Z");
    expect(currentStreak(days, sunday, "UTC")).toBe(0);
    expect(streakSummary([], sunday, "UTC")).toEqual({
      current: 0,
      best: 0,
      loggedToday: false,
      atRisk: false,
    });
  });

  it("uses the member's time zone for today", () => {
    // 21:00 on the 18th in Los Angeles is the 19th in UTC; in LA the 18th is logged.
    const instant = new Date("2026-12-19T05:00:00Z");
    expect(streakSummary(days, instant, "America/Los_Angeles").loggedToday).toBe(true);
    expect(streakSummary(days, instant, "UTC").loggedToday).toBe(false);
  });

  it("keeps a streak across a DST change", () => {
    const spring = dayRange("2026-03-05", "2026-03-10");
    expect(currentStreak(spring, new Date("2026-03-10T15:00:00Z"), "America/New_York")).toBe(6);
  });

  it("finds the best run and ignores duplicates", () => {
    expect(bestStreak([...days, "2026-12-11"])).toBe(4);
    expect(
      bestStreak([
        "2026-12-01",
        "2026-12-02",
        "2026-12-03",
        "2026-12-04",
        "2026-12-05",
        "2026-12-10",
      ]),
    ).toBe(5);
  });
});
