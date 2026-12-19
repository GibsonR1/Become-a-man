import { PILLAR_KEYS } from "@bam/core";
import { Emblem, PILLAR_ICONS, Wordmark } from "@bam/ui";
import { breakpoints, motion, pillarIcon, radius, shadow, space, zIndex } from "@bam/ui/tokens";
import { Section } from "./Section";

// Full class names so Tailwind finds them.
const RADIUS_CLASS: Record<keyof typeof radius, string> = {
  sm: "rounded-sm",
  md: "rounded-md",
  lg: "rounded-lg",
  full: "rounded-full",
};
const SHADOW_CLASS: Record<keyof typeof shadow.dark, string> = {
  sm: "shadow-sm",
  md: "shadow-md",
  lg: "shadow-lg",
  popover: "shadow-popover",
};
const PILLAR_NAME = {
  mind: "Mind",
  strength: "Strength",
  character: "Character",
  connection: "Connection",
  mission: "Mission",
  spirit: "Spirit",
} as const;

export function SpacingSection() {
  return (
    <Section
      id="spacing"
      title="Spacing"
      intro={`A ${String(space.unitPx)} px base. The class number times 4 is the size in px.`}
    >
      <ul className="space-y-2">
        {space.steps.map((step) => (
          <li key={step} className="flex items-center gap-3">
            <span className="w-28 shrink-0 text-body-sm text-text-muted numeric">
              {String(step)} · {String(step * space.unitPx)} px
            </span>
            <span
              aria-hidden="true"
              className="h-3 rounded-sm bg-steel"
              style={{ width: `calc(var(--spacing) * ${String(step)})` }}
            />
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function RadiusSection() {
  return (
    <Section
      id="radius"
      title="Radius"
      intro="Corners stay sharp. Nothing goes above 12 px except pills."
    >
      <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {(Object.keys(radius) as (keyof typeof radius)[]).map((name) => (
          <li key={name} className="text-center">
            <span
              aria-hidden="true"
              className={`mx-auto mb-2 block size-16 border-2 border-accent bg-surface ${RADIUS_CLASS[name]}`}
            />
            <span className="text-body-sm">
              {name} · <span className="text-text-muted numeric">{radius[name]}</span>
            </span>
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function ShadowSection() {
  return (
    <Section
      id="shadows"
      title="Shadows"
      intro="Dark mode uses borders and raised surfaces instead of shadows; only popovers cast one. Light mode uses soft shadows."
    >
      <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {(Object.keys(shadow.dark) as (keyof typeof shadow.dark)[]).map((name) => (
          <li
            key={name}
            className={`rounded-md border border-border bg-surface p-4 text-body-sm ${SHADOW_CLASS[name]}`}
          >
            {name}
          </li>
        ))}
      </ul>
      <p className="mt-4 text-body-sm text-text-muted">
        Layers (z-index):{" "}
        {Object.entries(zIndex)
          .map(([name, value]) => `${name} ${String(value)}`)
          .join(" · ")}
      </p>
    </Section>
  );
}

export function BreakpointSection() {
  return (
    <Section
      id="breakpoints"
      title="Breakpoints"
      intro="Mobile first: designed at 375 px, then wider layouts at each step."
    >
      <ul className="space-y-1 text-body-sm">
        <li>base · 0 (tested at 375 px) · single column, bottom tab bar</li>
        {(Object.keys(breakpoints) as (keyof typeof breakpoints)[]).map((name) => (
          <li key={name}>
            {name} · <span className="numeric">{breakpoints[name]}</span> (
            {String(Number.parseFloat(breakpoints[name]) * 16)} px)
          </li>
        ))}
      </ul>
      <p className="mt-4 text-body-sm">
        This window is at:{" "}
        <strong className="text-accent-text">
          <span className="md:hidden">base</span>
          <span className="hidden md:inline lg:hidden">md</span>
          <span className="hidden lg:inline xl:hidden">lg</span>
          <span className="hidden xl:inline 2xl:hidden">xl</span>
          <span className="hidden 2xl:inline">2xl</span>
        </strong>
      </p>
      <p className="mt-2 text-body-sm text-text-muted">
        Motion:{" "}
        {Object.entries(motion.duration)
          .map(([name, value]) => `${name} ${value}`)
          .join(" · ")}
      </p>
    </Section>
  );
}

export function IconSection() {
  return (
    <Section
      id="icons"
      title="Icons"
      intro="Lucide icons, stroke 1.75. Each pillar has its own icon and is always shown with its name. Flame is kept for streaks, so Spirit uses Sunrise."
    >
      <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {PILLAR_KEYS.map((key) => {
          const Icon = PILLAR_ICONS[key];
          return (
            <li
              key={key}
              className="flex items-center gap-2 rounded-md border border-border bg-surface p-3"
            >
              <Icon aria-hidden="true" className="size-6 text-accent-text" strokeWidth={1.75} />
              <span>
                {PILLAR_NAME[key]}{" "}
                <span className="block text-caption text-text-muted">{pillarIcon[key]}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}

export function BrandSection() {
  return (
    <Section
      id="brand"
      title="Brand"
      intro="The shield emblem and wordmark. The logo is a replaceable draft (Q08)."
    >
      <div className="flex flex-wrap items-end gap-8 text-text">
        {[16, 32, 128].map((size) => (
          <figure key={size} className="text-center">
            <Emblem
              size={size}
              title={`Become-A-Man emblem at ${String(size)} px`}
              className="mx-auto"
            />
            <figcaption className="mt-2 text-body-sm text-text-muted">{String(size)} px</figcaption>
          </figure>
        ))}
      </div>
      <div className="mt-8 flex flex-wrap items-center gap-8">
        <Wordmark size={16} />
        <Wordmark size={32} />
        <Wordmark size={128} className="max-w-full" />
      </div>
    </Section>
  );
}
