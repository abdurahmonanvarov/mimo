import { describe, expect, it } from "vitest";
import { canTransition, sanitizeRoles, createCelebrationSchema } from "./index";

describe("order state machine", () => {
  it("allows valid transitions", () => {
    expect(canTransition("pending", "accepted")).toBe(true);
    expect(canTransition("delivering", "delivered")).toBe(true);
  });
  it("blocks invalid transitions", () => {
    expect(canTransition("pending", "delivered")).toBe(false);
    expect(canTransition("rejected", "accepted")).toBe(false);
    expect(canTransition("delivered", "pending")).toBe(false);
  });
});

describe("roles", () => {
  it("drops unknown roles and duplicates", () => {
    expect(sanitizeRoles(["admin", "hacker", "admin", 5])).toEqual(["admin"]);
    expect(sanitizeRoles("admin")).toEqual([]);
  });
});

describe("celebration schema", () => {
  it("applies defaults and rejects empty title", () => {
    const ok = createCelebrationSchema.parse({ type: "birthday", title: " Tug'ilgan kun " });
    expect(ok.privacy).toBe("private");
    expect(ok.title).toBe("Tug'ilgan kun");
    expect(createCelebrationSchema.safeParse({ type: "birthday", title: "" }).success).toBe(false);
  });
});
