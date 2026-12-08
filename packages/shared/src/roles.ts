export const ROLES = [
  "user",
  "partner_owner",
  "partner_staff",
  "celebration_organizer",
  "celebration_participant",
  "admin",
  "super_admin",
] as const;
export type Role = (typeof ROLES)[number];

export const isRole = (v: unknown): v is Role =>
  typeof v === "string" && (ROLES as readonly string[]).includes(v);

/** Klient yuborgan rolga ishonilmaydi: faqat tanilgan qiymatlar o'tadi. */
export const sanitizeRoles = (input: unknown): Role[] =>
  Array.isArray(input) ? Array.from(new Set(input.filter(isRole))) : [];

export const hasAnyRole = (roles: readonly Role[], allowed: readonly Role[]) =>
  allowed.some((r) => roles.includes(r));

export const ADMIN_ROLES: readonly Role[] = ["admin", "super_admin"];
export const PARTNER_ROLES: readonly Role[] = ["partner_owner", "partner_staff"];
