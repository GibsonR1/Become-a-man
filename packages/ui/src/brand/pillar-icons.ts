import type { PillarKey } from "@bam/core";
import { Brain, Dumbbell, Shield, Sunrise, Target, Users, type LucideIcon } from "lucide-react";
import { pillarIcon } from "../tokens/tokens";

const ICONS = { Brain, Dumbbell, Shield, Users, Target, Sunrise } satisfies Record<
  (typeof pillarIcon)[PillarKey],
  LucideIcon
>;

/** The lucide icon component for each pillar (names in tokens.ts, docs/BUILD_PLAN.md §6.6). */
export const PILLAR_ICONS: Readonly<Record<PillarKey, LucideIcon>> = {
  mind: ICONS[pillarIcon.mind],
  strength: ICONS[pillarIcon.strength],
  character: ICONS[pillarIcon.character],
  connection: ICONS[pillarIcon.connection],
  mission: ICONS[pillarIcon.mission],
  spirit: ICONS[pillarIcon.spirit],
};
