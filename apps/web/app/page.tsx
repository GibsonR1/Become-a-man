import { PILLAR_KEYS, type PillarKey } from "@bam/core";

// Holding page until the marketing site is built (Parts 09 and 10).
const PILLAR_NAMES: Record<PillarKey, string> = {
  mind: "Mind",
  strength: "Strength",
  character: "Character",
  connection: "Connection",
  mission: "Mission",
  spirit: "Spirit",
};

export default function HomePage() {
  return (
    <main className="mx-auto max-w-prose px-4 py-12 md:px-6">
      <h1 translate="no">Become-A-Man</h1>
      <p className="mt-4 text-body-lg text-text-muted">
        A clear, practical path to become strong in body, mind, character, relationships, work and
        faith.
      </p>
      <h2 className="mt-10">{PILLAR_KEYS.length} pillars</h2>
      <ul className="mt-4 list-disc space-y-1 pl-6">
        {PILLAR_KEYS.map((key) => (
          <li key={key}>{PILLAR_NAMES[key]}</li>
        ))}
      </ul>
    </main>
  );
}
