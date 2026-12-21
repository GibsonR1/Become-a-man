/**
 * The six pillars of the academy (docs/PLAN.md → "Curriculum architecture").
 * Every track, lesson, habit and score belongs to one of them.
 */
export const PILLAR_KEYS = [
  "mind",
  "strength",
  "character",
  "connection",
  "mission",
  "spirit",
] as const;

export type PillarKey = (typeof PILLAR_KEYS)[number];

/**
 * Display name of each pillar. Renaming a pillar (docs/QUESTIONS.md Q01) is a change here
 * and in content/pillars.json only.
 */
export const PILLAR_NAMES: Readonly<Record<PillarKey, string>> = {
  mind: "Mind",
  strength: "Strength",
  character: "Character",
  connection: "Connection",
  mission: "Mission",
  spirit: "Spirit",
};

export interface PillarDefinition {
  readonly key: PillarKey;
  readonly title: string;
  /** One line on what the pillar builds. */
  readonly description: string;
  /** The topics from the PLAN.md pillar table; each is a track (tracks.ts). */
  readonly topics: readonly string[];
}

/** The pillar table from PLAN.md, in plan order. */
export const PILLARS: readonly PillarDefinition[] = [
  {
    key: "mind",
    title: PILLAR_NAMES.mind,
    description: "Think clearly, control yourself and plan the life you want.",
    topics: [
      "Mindset and psychology",
      "Self-control",
      "Pressure handling",
      "Problem solving",
      "Goals, visions and dreams",
      "Planning your future life",
    ],
  },
  {
    key: "strength",
    title: PILLAR_NAMES.strength,
    description: "Build a body that works hard, stays healthy and can protect.",
    topics: [
      "Fitness and training",
      "Health and wellbeing",
      "Testosterone, sleep and nutrition",
      "Toughness",
      "Fighting and self-defense",
    ],
  },
  {
    key: "character",
    title: PILLAR_NAMES.character,
    description: "Keep your word and become a man others can rely on.",
    topics: [
      "Discipline and responsibility",
      "Values and traits",
      "Personality",
      "Masculinity",
      "Role models",
      "Greatness",
    ],
  },
  {
    key: "connection",
    title: PILLAR_NAMES.connection,
    description: "Lead in friendship, dating and marriage with honesty and respect.",
    topics: [
      "Social intelligence",
      "Emotional intelligence",
      "Charm and charisma",
      "Understanding women",
      "Talking to women",
      "Relationships and finding a wife",
      "Spotting manipulation",
    ],
  },
  {
    key: "mission",
    title: PILLAR_NAMES.mission,
    description: "Build a career, real skills and work that provides.",
    topics: [
      "Career building",
      "Sales and influence",
      "Business and building",
      "Leadership",
      "Building a following",
      "Skills",
    ],
  },
  {
    key: "spirit",
    title: PILLAR_NAMES.spirit,
    description: "Know what you live for, and live it.",
    topics: ["Faith and religion", "Redemption", "Purpose and legacy", "Hobbies and interests"],
  },
];
