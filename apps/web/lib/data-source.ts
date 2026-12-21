import "server-only";
import { createMockDataSource, getMockStore, type DataSource } from "@bam/db";
import { cookies } from "next/headers";
import { cache } from "react";
import { resolveDataSourceKind } from "./data-source-config";
import {
  parsePersona,
  parseScenario,
  parseSessionId,
  PERSONA_COOKIE,
  SCENARIO_COOKIE,
  SESSION_COOKIE,
} from "./mock-cookies";

/**
 * The data source for this request (docs/BUILD_PLAN.md §8 point 6). In mock mode the
 * persona, scenario and session cookies pick whose data is shown and how.
 */
export const getDataSource = cache(async (): Promise<DataSource> => {
  const kind = resolveDataSourceKind(process.env);
  if (kind === "supabase") {
    throw new Error(
      "The Supabase data source is built in Stage D (Part 40 onward). Use DATA_SOURCE=mock until then.",
    );
  }
  const jar = await cookies();
  const persona = parsePersona(jar.get(PERSONA_COOKIE)?.value);
  const scenario = parseScenario(jar.get(SCENARIO_COOKIE)?.value);
  const sessionId = parseSessionId(jar.get(SESSION_COOKIE)?.value);
  const store = getMockStore(sessionId, persona, scenario, new Date());
  return createMockDataSource({ persona, scenario, store });
});
