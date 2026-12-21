import { contrastRatio } from "@bam/core";
import {
  color,
  COLOR_ROLES,
  CONTRAST_MINIMUM,
  TEXT_COLOR_ROLES,
  type ColorRole,
} from "@bam/ui/tokens";
import { Section } from "./Section";

const TEXT_ROLES = new Set<ColorRole>(TEXT_COLOR_ROLES);

function ratio(fg: string, bg: string, places = 1): string {
  return contrastRatio(fg, bg).toFixed(places);
}

function ThemeSwatches({ theme }: { readonly theme: "dark" | "light" }) {
  const scale = color[theme];
  return (
    <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3" aria-label={`${theme} theme colours`}>
      {COLOR_ROLES.map((role) => {
        const isText = TEXT_ROLES.has(role);
        const minimum = CONTRAST_MINIMUM[role] ?? 4.5;
        const ratios = isText
          ? [
              { against: "bg", value: ratio(scale[role], scale.bg) },
              { against: "surface", value: ratio(scale[role], scale.surface) },
              { against: "raised", value: ratio(scale[role], scale["surface-raised"]) },
            ]
          : [];
        const passes = ratios.every((r) => Number(r.value) >= minimum);
        return (
          <li
            key={role}
            className="flex gap-3 rounded-md border border-border bg-surface p-3"
            data-role={role}
          >
            <span
              aria-hidden="true"
              className="size-12 shrink-0 rounded-sm border border-border"
              style={{ backgroundColor: `var(--bam-color-${role})` }}
            />
            <div className="min-w-0">
              <p className="font-semibold break-words">{role}</p>
              <p className="text-body-sm text-text-muted numeric">{scale[role]}</p>
              {isText ? (
                <p className="text-body-sm numeric" data-testid={`contrast-${theme}-${role}`}>
                  {ratios.map((r) => `${r.value} on ${r.against}`).join(" · ")}{" "}
                  <span className={passes ? "text-success" : "text-danger"}>
                    {passes ? `passes ${String(minimum)}:1` : `below ${String(minimum)}:1`}
                  </span>
                </p>
              ) : role === "on-accent" ? (
                <p className="text-body-sm numeric" data-testid={`contrast-${theme}-${role}`}>
                  {ratio(scale[role], scale.accent, 2)} on accent ·{" "}
                  {ratio(scale[role], scale["accent-hover"], 2)} on accent-hover
                </p>
              ) : (
                <p className="text-body-sm text-text-subtle">Fill or decorative</p>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

// The core utilities, each on a real element (the e2e test reads their computed colours).
function UtilitySamples() {
  return (
    <ul className="flex flex-wrap gap-3 text-body-sm" aria-label="Colour utility classes">
      <li
        data-utility="bg-bg"
        className="rounded-sm border border-border bg-bg px-3 py-2 text-text"
      >
        bg-bg
      </li>
      <li
        data-utility="bg-surface"
        className="rounded-sm border border-border bg-surface px-3 py-2 text-text"
      >
        bg-surface
      </li>
      <li data-utility="text-text" className="rounded-sm border border-border px-3 py-2 text-text">
        text-text
      </li>
      <li
        data-utility="text-text-muted"
        className="rounded-sm border border-border px-3 py-2 text-text-muted"
      >
        text-text-muted
      </li>
      <li
        data-utility="bg-accent text-on-accent"
        className="rounded-sm bg-accent px-3 py-2 text-on-accent"
      >
        bg-accent + text-on-accent
      </li>
      <li
        data-utility="text-accent-text"
        className="rounded-sm border border-border px-3 py-2 text-accent-text"
      >
        text-accent-text
      </li>
      <li data-utility="ring-focus-ring" className="rounded-sm px-3 py-2 ring-2 ring-focus-ring">
        ring-focus-ring
      </li>
    </ul>
  );
}

export function ColorSection() {
  return (
    <Section
      id="colours"
      title="Colours"
      intro="Semantic tokens for the current theme. Contrast is worked out live against bg, surface and raised: text needs 4.5:1, chart fills and input borders 3:1."
    >
      <UtilitySamples />
      <div className="mt-6 light:hidden">
        <ThemeSwatches theme="dark" />
      </div>
      <div className="hidden light:block">
        <ThemeSwatches theme="light" />
      </div>
    </Section>
  );
}
