/**
 * Crisis helplines (docs/QUESTIONS.md Q25). Gibson re-checks every number against the
 * official sources before launch (task 62.4) and sets `verifiedOn`.
 */
export interface CrisisResource {
  /** ISO 3166-1 alpha-2 country codes this line serves. */
  readonly countries: readonly string[];
  readonly country: string;
  readonly name: string;
  readonly phone: string;
  /** Digits and + only, for a tel: link. */
  readonly tel: string;
  readonly text?: string;
}

export const CRISIS_RESOURCES: readonly CrisisResource[] = [
  {
    countries: ["US"],
    country: "United States",
    name: "988 Suicide & Crisis Lifeline",
    phone: "988",
    tel: "988",
    text: "Text 988",
  },
  {
    countries: ["GB", "IE"],
    country: "United Kingdom and Ireland",
    name: "Samaritans",
    phone: "116 123",
    tel: "116123",
  },
  { countries: ["AU"], country: "Australia", name: "Lifeline", phone: "13 11 14", tel: "131114" },
  {
    countries: ["CA"],
    country: "Canada",
    name: "9-8-8 Suicide Crisis Helpline",
    phone: "988",
    tel: "988",
    text: "Text 988",
  },
];

/** Set by Gibson after the Part 62 check; null until then. */
export const CRISIS_RESOURCES_VERIFIED_ON: string | null = null;

export const FIND_A_HELPLINE_URL = "https://findahelpline.com";

/** The member's country first (from a locale like "en-GB"), then the rest in the Q25 order. */
export function crisisResourcesFor(locale: string | undefined): CrisisResource[] {
  const region = locale?.split(/[-_]/)[1]?.toUpperCase();
  const all = [...CRISIS_RESOURCES];
  const index = region ? all.findIndex((resource) => resource.countries.includes(region)) : -1;
  if (index <= 0) return all;
  const [first] = all.splice(index, 1);
  return first ? [first, ...all] : all;
}
