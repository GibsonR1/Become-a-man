import { typeScale, type TypeStepName } from "@bam/ui/tokens";
import { Section } from "./Section";

// Full class names so Tailwind finds them. Display steps use Oswald in uppercase.
const STEP_CLASS: Record<TypeStepName, string> = {
  "display-2xl": "text-display-2xl font-display uppercase tracking-[0.02em]",
  "display-xl": "text-display-xl font-display uppercase tracking-[0.02em]",
  h1: "text-h1 font-display uppercase tracking-[0.02em]",
  h2: "text-h2 font-display uppercase tracking-[0.02em]",
  h3: "text-h3",
  h4: "text-h4",
  "body-lg": "text-body-lg",
  body: "text-body",
  "body-sm": "text-body-sm",
  caption: "text-caption",
  overline: "text-overline uppercase",
};

export function TypeSection() {
  return (
    <Section
      id="typography"
      title="Typography"
      intro="Oswald for display and the first two heading levels, Inter for everything else. Sizes grow smoothly from 375 px to 1280 px wide."
    >
      <ol className="space-y-6">
        {(Object.keys(typeScale) as TypeStepName[]).map((name) => {
          const step = typeScale[name];
          const size =
            step.minPx === step.maxPx
              ? `${String(step.minPx)} px`
              : `${String(step.minPx)} → ${String(step.maxPx)} px`;
          return (
            <li key={name} className="border-b border-border pb-4">
              <p className="mb-1 text-body-sm text-text-muted">
                <span className="font-semibold text-text">{name}</span> · {size} · weight{" "}
                {String(step.weight)} · line height {String(step.lineHeight)}
              </p>
              <p className={`${STEP_CLASS[name]} break-words`}>Strength, character, purpose</p>
            </li>
          );
        })}
      </ol>
      <p className="mt-6 text-body-sm text-text-muted">
        Numbers use tabular figures:{" "}
        <span className="text-h3 text-text numeric">1,280 · 0,375 · 07:45</span>
      </p>
    </Section>
  );
}
