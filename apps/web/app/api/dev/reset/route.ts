import { resetMockSession } from "@bam/db";
import { cookies } from "next/headers";
import { devRoutesEnabled } from "@/lib/data-source-config";
import { parseSessionId, SESSION_COOKIE } from "@/lib/mock-cookies";

/** Resets this browser's mock store (DevToolbar, Part 09). 404 outside mock development. */
export async function POST(): Promise<Response> {
  if (!devRoutesEnabled(process.env)) return new Response("Not found", { status: 404 });
  const jar = await cookies();
  const removed = resetMockSession(parseSessionId(jar.get(SESSION_COOKIE)?.value));
  return Response.json({ ok: true, removed });
}

export function GET(): Response {
  return new Response("Not found", { status: 404 });
}
