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
