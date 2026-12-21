/**
 * Site-wide details. Nothing hard-codes a domain or handle (docs/QUESTIONS.md Q07): the app
 * passes its public env, and links that are not configured yet are simply left out.
 */
export const SITE_NAME = "Become-A-Man";

export const SOCIAL_NETWORKS = ["tiktok", "instagram", "youtube", "facebook", "x"] as const;

export type SocialNetwork = (typeof SOCIAL_NETWORKS)[number];

const SOCIAL_ENV: Readonly<Record<SocialNetwork, string>> = {
  tiktok: "NEXT_PUBLIC_SOCIAL_TIKTOK",
  instagram: "NEXT_PUBLIC_SOCIAL_INSTAGRAM",
  youtube: "NEXT_PUBLIC_SOCIAL_YOUTUBE",
  facebook: "NEXT_PUBLIC_SOCIAL_FACEBOOK",
  x: "NEXT_PUBLIC_SOCIAL_X",
};

export interface SiteConfig {
  readonly name: string;
  readonly url: string | null;
  readonly supportEmail: string | null;
  readonly social: Readonly<Partial<Record<SocialNetwork, string>>>;
}

type Env = Readonly<Record<string, string | undefined>>;

const WEB_ADDRESS = /^https?:\/\/[a-z0-9.-]+\.[a-z]{2,}(:\d+)?(\/[^\s]*)?$/i;

function webAddress(value: string | undefined): string | null {
  const trimmed = value?.trim();
  if (!trimmed || !WEB_ADDRESS.test(trimmed)) return null;
  return trimmed.replace(/\/$/, "");
}

/** Builds the site config from public env variables; anything missing or invalid is left out. */
export function siteConfig(env: Env): SiteConfig {
  const social: Partial<Record<SocialNetwork, string>> = {};
  for (const network of SOCIAL_NETWORKS) {
    const url = webAddress(env[SOCIAL_ENV[network]]);
    if (url) social[network] = url;
  }
  const email = env.NEXT_PUBLIC_SUPPORT_EMAIL?.trim();
  return {
    name: SITE_NAME,
    url: webAddress(env.NEXT_PUBLIC_SITE_URL),
    supportEmail: email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null,
    social,
  };
}
