import { z } from "zod";
import { CELEBRATION_TYPES, CHAT_MODES, PRIVACY_MODES } from "./enums";

export const createCelebrationSchema = z.object({
  type: z.enum(CELEBRATION_TYPES),
  title: z.string().trim().min(1).max(120),
  message: z.string().trim().max(5000).optional(),
  theme: z.string().trim().min(1).max(40).default("warm-rose"),
  privacy: z.enum(PRIVACY_MODES).default("private"),
  chatMode: z.enum(CHAT_MODES).default("none"),
});
export type CreateCelebrationInput = z.infer<typeof createCelebrationSchema>;
