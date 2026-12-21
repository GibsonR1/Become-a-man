import { z } from "zod";

/** An email address as typed by a person: trimmed, lower-cased, and checked. */
export const emailSchema = z
  .string()
  .trim()
  .min(1, "Enter your email address.")
  .max(254, "That email address is too long.")
  .pipe(z.email("Enter an email address like name@example.com."))
  .transform((value) => value.toLowerCase());

export type Email = z.output<typeof emailSchema>;
