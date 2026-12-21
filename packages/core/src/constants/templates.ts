import type { PillarKey } from "./pillars";

export interface TemplateDefinition {
  readonly slug: string;
  readonly title: string;
  readonly pillar: PillarKey;
}

/** The 12 templates from PLAN.md → "Templates (downloadable and fillable in-app)". */
export const TEMPLATES: readonly TemplateDefinition[] = [
  { slug: "weekly-planner", title: "Weekly planner", pillar: "mind" },
  { slug: "morning-routine", title: "Morning routine", pillar: "character" },
  { slug: "goal-setting-sheet", title: "Goal-setting sheet", pillar: "mind" },
  { slug: "workout-program", title: "Workout program", pillar: "strength" },
  { slug: "meal-plan", title: "Meal plan", pillar: "strength" },
  { slug: "budget", title: "Budget", pillar: "mission" },
  { slug: "cv-and-linkedin", title: "CV and LinkedIn profile", pillar: "mission" },
  { slug: "sales-script", title: "Sales script", pillar: "mission" },
  { slug: "first-date-checklist", title: "First-date planning checklist", pillar: "connection" },
  {
    slug: "conflict-conversation-script",
    title: "Conflict conversation script",
    pillar: "connection",
  },
  { slug: "personal-code-of-honor", title: "Personal code of honor", pillar: "character" },
  {
    slug: "90-day-transformation-tracker",
    title: "90-day transformation tracker",
    pillar: "character",
  },
];
