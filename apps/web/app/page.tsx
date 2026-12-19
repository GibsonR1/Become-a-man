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
    <main>
      <h1 translate="no">Become-A-Man</h1>
      <p>
        A clear, practical path to become strong in body, mind, character, relationships, work and
        faith.
      </p>
      <h2>{PILLAR_KEYS.length} pillars</h2>
      <ul>
        {PILLAR_KEYS.map((key) => (
          <li key={key}>{PILLAR_NAMES[key]}</li>
        ))}
      </ul>
    </main>
  );
}
