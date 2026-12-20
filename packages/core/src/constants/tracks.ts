import { PILLARS, type PillarKey } from "./pillars";

export interface TrackDefinition {
  readonly slug: string;
  readonly title: string;
  readonly pillar: PillarKey;
  /** Foundation level open to Free members (docs/QUESTIONS.md Q02). */
  readonly freePreview: boolean;
  /** One of the three tracks built first (Q02, PLAN.md Phase 0). */
  readonly mvp: boolean;
}

/** The six free Foundation tracks, one per pillar (Q02). */
const FREE_PREVIEW = new Set([
  "mindset-and-psychology",
  "fitness-and-training",
  "discipline-and-responsibility",
  "social-intelligence",
  "career-building",
  "purpose-and-legacy",
]);

/** The three MVP tracks (Q02). */
const MVP = new Set([
  "discipline-and-responsibility",
  "mindset-and-psychology",
  "fitness-and-training",
]);

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Every track: one per topic in the PLAN.md pillar table (34). The planning docs said 41;
 * the table has 34 topics, so 34 is correct (docs/QUESTIONS.md Q56).
 */
export const TRACKS: readonly TrackDefinition[] = PILLARS.flatMap((pillar) =>
  pillar.topics.map((title) => {
    const slug = slugify(title);
    return {
      slug,
      title,
      pillar: pillar.key,
      freePreview: FREE_PREVIEW.has(slug),
      mvp: MVP.has(slug),
    };
  }),
);
