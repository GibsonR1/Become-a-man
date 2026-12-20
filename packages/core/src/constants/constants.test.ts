import { describe, expect, it } from "vitest";
import { CRISIS_RESOURCES, crisisResourcesFor, FIND_A_HELPLINE_URL } from "../ai/crisis-resources";
import { BADGES } from "./badges";
import { PILLAR_KEYS, PILLARS } from "./pillars";
import { PROGRAMS } from "./programs";
import { RANK_KEYS, RANK_THRESHOLDS } from "./ranks";
import { siteConfig, SITE_NAME } from "./site";
import { FORGE_PRICE_RANGE, hasTier, TIER_PRICES } from "./tiers";
import { TEMPLATES } from "./templates";
import { TRACKERS } from "./trackers";
import { slugify, TRACKS } from "./tracks";

describe("curriculum constants", () => {
  it("lists the six pillars in plan order with their topics", () => {
    expect(PILLARS.map((pillar) => pillar.key)).toEqual([...PILLAR_KEYS]);
    expect(PILLARS.map((pillar) => pillar.topics.length)).toEqual([6, 5, 6, 7, 6, 4]);
  });

  it("has one track per topic: 34 (Q56)", () => {
    expect(TRACKS).toHaveLength(34);
    expect(new Set(TRACKS.map((track) => track.slug)).size).toBe(34);
  });

  it("marks the Q02 free and MVP tracks", () => {
    expect(TRACKS.filter((t) => t.freePreview).map((t) => t.slug)).toEqual([
      "mindset-and-psychology",
      "fitness-and-training",
      "discipline-and-responsibility",
      "social-intelligence",
      "career-building",
      "purpose-and-legacy",
    ]);
    expect(TRACKS.filter((t) => t.mvp).map((t) => t.slug)).toEqual([
      "mindset-and-psychology",
      "fitness-and-training",
      "discipline-and-responsibility",
    ]);
    // One free track in each pillar.
    expect(new Set(TRACKS.filter((t) => t.freePreview).map((t) => t.pillar)).size).toBe(6);
  });

  it("slugifies titles", () => {
    expect(slugify("Testosterone, sleep and nutrition")).toBe("testosterone-sleep-and-nutrition");
  });

  it("lists the 7 programs (Q13) and 12 templates", () => {
    expect(PROGRAMS).toHaveLength(7);
    expect(PROGRAMS.filter((p) => p.tier === "free").map((p) => p.slug)).toEqual(["7-day-reset"]);
    expect(TEMPLATES).toHaveLength(12);
  });

  it("lists the nine trackers from the plan", () => {
    expect(TRACKERS.map((t) => t.key)).toEqual([
      "habits",
      "workout",
      "body",
      "discipline",
      "goals",
      "money",
      "reading",
      "social",
      "faith",
    ]);
  });

  it("has about 20 badges with the plan's four names", () => {
    expect(BADGES.length).toBeGreaterThanOrEqual(20);
    const titles = BADGES.map((b) => b.title);
    for (const name of ["30-Day Discipline", "First Approach", "1,000 Pushups", "Debt Free"])
      expect(titles).toContain(name);
    expect(new Set(BADGES.map((b) => b.slug)).size).toBe(BADGES.length);
  });
});

describe("tiers and ranks", () => {
  it("uses the Q03 prices and the Q04 thresholds", () => {
    expect(TIER_PRICES.core).toEqual({ monthly: 19, yearly: 190, trialDays: 7 });
    expect(TIER_PRICES.pro).toEqual({ monthly: 49, yearly: 490, trialDays: 0 });
    expect(FORGE_PRICE_RANGE).toEqual({ min: 3000, max: 5000, weeks: 12 });
    expect(RANK_KEYS.map((rank) => RANK_THRESHOLDS[rank])).toEqual([
      0, 500, 1500, 4000, 9000, 18000,
    ]);
    expect(hasTier("pro", "core")).toBe(true);
    expect(hasTier("core", "pro")).toBe(false);
  });
});

describe("site config (Q07)", () => {
  it("keeps only configured, valid links", () => {
    const config = siteConfig({
      NEXT_PUBLIC_SITE_URL: "https://example.com/",
      NEXT_PUBLIC_SUPPORT_EMAIL: "help@example.com",
      NEXT_PUBLIC_SOCIAL_YOUTUBE: "https://youtube.com/@example",
      NEXT_PUBLIC_SOCIAL_X: "not a url",
    });
    expect(config).toEqual({
      name: SITE_NAME,
      url: "https://example.com",
      supportEmail: "help@example.com",
      social: { youtube: "https://youtube.com/@example" },
    });
    expect(siteConfig({})).toEqual({ name: SITE_NAME, url: null, supportEmail: null, social: {} });
    expect(siteConfig({ NEXT_PUBLIC_SUPPORT_EMAIL: "nope" }).supportEmail).toBeNull();
  });
});

describe("crisis resources (Q25)", () => {
  it("puts the member's country first", () => {
    expect(crisisResourcesFor("en-GB")[0]?.country).toBe("United Kingdom and Ireland");
    expect(crisisResourcesFor("en-AU")[0]?.country).toBe("Australia");
    expect(crisisResourcesFor("en-US")[0]?.country).toBe("United States");
    expect(crisisResourcesFor("fr-FR")).toEqual([...CRISIS_RESOURCES]);
    expect(crisisResourcesFor(undefined)).toHaveLength(4);
  });

  it("has dialable numbers and the helpline finder", () => {
    for (const resource of CRISIS_RESOURCES) expect(resource.tel).toMatch(/^\+?\d+$/);
    expect(FIND_A_HELPLINE_URL).toBe("https://findahelpline.com");
  });
});
