export const CELEBRATION_TYPES = [
  "birthday", "wedding", "anniversary", "graduation", "holiday", "friendship", "memory",
] as const;
export type CelebrationType = (typeof CELEBRATION_TYPES)[number];

export const PRIVACY_MODES = ["public", "password", "invite_only", "private"] as const;
export type PrivacyMode = (typeof PRIVACY_MODES)[number];

export const CHAT_MODES = ["none", "private_two", "group"] as const;
export type ChatMode = (typeof CHAT_MODES)[number];

export const LOCALES = ["uz", "ru", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "uz";
