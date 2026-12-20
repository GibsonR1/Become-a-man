/**
 * The draft crisis message from content/charter/crisis-message.md, shown on the styleguide.
 * crisis-draft.test.ts keeps this in step with the file. Gibson writes and approves the final
 * text (Part 52); the AI never generates it.
 */
export const CRISIS_DRAFT = {
  title: "You don't have to carry this alone",
  paragraphs: [
    "If you're thinking about ending your life or hurting yourself, please talk to someone right now. These lines are free, confidential and open day and night.",
    "Reaching out takes strength, and you just did it. Call one of the numbers below, or text if talking feels like too much right now.",
    "If you are in immediate danger, call your local emergency number.",
  ],
} as const;

/** Sample helplines from docs/QUESTIONS.md Q25; Part 62 verifies every number before launch. */
export const SAMPLE_HELPLINES = [
  {
    country: "United States",
    name: "988 Suicide & Crisis Lifeline",
    phone: "988",
    tel: "988",
    text: "Text 988",
  },
  { country: "United Kingdom and Ireland", name: "Samaritans", phone: "116 123", tel: "116123" },
  { country: "Australia", name: "Lifeline", phone: "13 11 14", tel: "131114" },
  {
    country: "Canada",
    name: "9-8-8 Suicide Crisis Helpline",
    phone: "988",
    tel: "988",
    text: "Text 988",
  },
] as const;
