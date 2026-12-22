import { z } from "astro/zod";

export const contactMessageMinLength = 10;

export const contactSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.email().max(200),
  subject: z.string().trim().max(160).default(""),
  message: z.string().trim().min(contactMessageMinLength).max(5000),
  lang: z.enum(["es", "en"]).default("es"),
  /** Honeypot: must accept any value so spam is swallowed silently (a 400 would reveal the trap). */
  website: z.string().default(""),
});
