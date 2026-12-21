import { PERSONA_KEYS, SCENARIO_KEYS } from "@bam/db";
import { cookies } from "next/headers";
import { z } from "zod";
import { devRoutesEnabled } from "@/lib/data-source-config";
import { parsePersona, parseScenario, PERSONA_COOKIE, SCENARIO_COOKIE } from "@/lib/mock-cookies";

const Input = z.strictObject({
  persona: z.enum([...PERSONA_KEYS, "signed-out"]),
  scenario: z.enum(SCENARIO_KEYS).default("default"),
});

const COOKIE = { path: "/", sameSite: "lax", httpOnly: true } as const;

/** Switches the mock persona and scenario (DevToolbar, Part 09). 404 outside mock development. */
export async function POST(request: Request): Promise<Response> {
  if (!devRoutesEnabled(process.env)) return new Response("Not found", { status: 404 });
  const parsed = Input.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return Response.json({ ok: false, error: "Unknown persona or scenario." }, { status: 400 });
  const jar = await cookies();
  if (parsed.data.persona === "signed-out") jar.delete(PERSONA_COOKIE);
  else jar.set(PERSONA_COOKIE, parsed.data.persona, COOKIE);
  jar.set(SCENARIO_COOKIE, parsed.data.scenario, COOKIE);
  return Response.json({ ok: true, ...parsed.data });
}

/** The current persona and scenario. */
export async function GET(): Promise<Response> {
  if (!devRoutesEnabled(process.env)) return new Response("Not found", { status: 404 });
  const jar = await cookies();
  return Response.json({
    persona: parsePersona(jar.get(PERSONA_COOKIE)?.value) ?? "signed-out",
    scenario: parseScenario(jar.get(SCENARIO_COOKIE)?.value),
  });
}
