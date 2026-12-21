"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { resolveDataSourceKind } from "@/lib/data-source-config";
import { PERSONA_COOKIE } from "@/lib/mock-cookies";

/** Logs out. Mock mode drops the persona cookie; real sign-out arrives with Part 44. */
export async function logOut(): Promise<void> {
  if (resolveDataSourceKind(process.env) !== "mock") {
    throw new Error("Sign-out with Supabase is built in Part 44.");
  }
  (await cookies()).delete(PERSONA_COOKIE);
  redirect("/");
}
