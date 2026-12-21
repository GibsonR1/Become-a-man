import { runCoachContract } from "./ai.contract";
import { runCommunityContract } from "./community.contract";
import {
  runGoalContract,
  runHabitContract,
  runMissionContract,
  runTrackerContract,
} from "./daily.contract";
import { runGrowthContract } from "./growth.contract";
import type { MakeFixture } from "./harness";
import { runLearningContract } from "./learning.contract";
import { runMemberContract } from "./member.contract";
import { runToolsContract } from "./tools.contract";

export type { MakeFixture } from "./harness";

/** Every repository contract. Stage D runs the same suites against Supabase. */
export function runAllContracts(make: MakeFixture): void {
  runMemberContract(make);
  runMissionContract(make);
  runHabitContract(make);
  runTrackerContract(make);
  runGoalContract(make);
  runLearningContract(make);
  runToolsContract(make);
  runCoachContract(make);
  runCommunityContract(make);
  runGrowthContract(make);
}
