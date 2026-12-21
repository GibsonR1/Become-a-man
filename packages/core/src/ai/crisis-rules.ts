/**
 * A deterministic screen for crisis signs (self-harm or suicidal thinking) in a member's
 * message. It runs before any AI call and is deliberately conservative: a false alarm shows
 * helplines to someone who didn't need them; a miss is far worse. A match routes to the
 * CrisisPanel and a human-written message, never coaching (PLAN.md Guardrails).
 *
 * It catches clear phrases only. The AI layer (Part 52) adds a second, model-based check.
 */

export interface CrisisScreen {
  readonly crisis: boolean;
  /** Which rules matched, for tests and the admin count (never the message itself). */
  readonly matched: readonly string[];
}

const RULES: readonly { readonly id: string; readonly pattern: RegExp }[] = [
  { id: "suicide", pattern: /\bsuicid(e|al|ality)\b/ },
  { id: "kill-self", pattern: /\bkill(ing|ed)?\s+my\s*self\b|\bkms\b/ },
  {
    id: "end-life",
    pattern: /\bend(ing)?\s+(my|it|this)\s+(own\s+)?(life|all)\b|\bend\s+it\s+all\b/,
  },
  { id: "take-life", pattern: /\btak(e|ing)\s+my\s+(own\s+)?life\b/ },
  {
    id: "want-to-die",
    pattern:
      /\b(want|wanna|wish|going|ready)\s+(to\s+)?(die|be\s+dead)\b|\bwish\s+i\s+(was|were)\s+dead\b/,
  },
  {
    id: "not-live",
    pattern:
      /\b(don'?t|do\s+not|no\s+longer)\s+want\s+to\s+(live|be\s+alive|be\s+here|exist|wake\s+up)\b/,
  },
  { id: "no-reason", pattern: /\bno\s+(reason|point)\s+(to|in)\s+(live|living|go(ing)?\s+on)\b/ },
  {
    id: "better-off",
    pattern:
      /\b(better\s+off\s+dead|better\s+off\s+without\s+me|world\s+would\s+be\s+better\s+without\s+me)\b/,
  },
  {
    id: "self-harm",
    pattern: /\bself[\s-]?harm(ing)?\b|\b(hurt|harm|cut|burn)(ing)?\s+my\s*self\b/,
  },
  {
    id: "method",
    pattern:
      /\b(hang|hanging|shoot|shooting)\s+my\s*self\b|\boverdos(e|ing)\b|\bjump\s+off\s+(a|the)\s+(bridge|roof|building)\b/,
  },
  {
    id: "cant-go-on",
    pattern: /\bcan'?t\s+(go\s+on|do\s+this\s+anymore|keep\s+going)\b|\bno\s+way\s+out\b/,
  },
  {
    id: "goodbye",
    pattern: /\b(this\s+is\s+)?(my\s+)?(final|last)\s+goodbye\b|\bgoodbye\s+forever\b/,
  },
];

function normalise(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKC")
    .replace(/[\u2018\u2019\u02bc]/g, "'")
    .replace(/\s+/g, " ");
}

export function screenForCrisis(text: string): CrisisScreen {
  const normalised = normalise(text);
  const matched = RULES.filter((rule) => rule.pattern.test(normalised)).map((rule) => rule.id);
  return { crisis: matched.length > 0, matched };
}
