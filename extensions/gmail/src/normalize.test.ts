import { describe, it, expect } from "vitest";
import { normalizeGmailTarget } from "./normalize.js";

describe("normalizeGmailTarget", () => {
  it("normalizes email addresses", () => {
    expect(normalizeGmailTarget("test@example.com")).toBe("test@example.com");
    expect(normalizeGmailTarget("  test@example.com  ")).toBe("test@example.com");
  });

  it("normalizes thread IDs", () => {
    // Gmail thread IDs are 16+ hex chars
    expect(normalizeGmailTarget("19c01790b12548a8")).toBe("19c01790b12548a8");
    expect(normalizeGmailTarget("194A1234BCDEF012")).toBe("194a1234bcdef012"); // lowercased
  });

  it("rejects invalid", () => {
    expect(normalizeGmailTarget("invalid")).toBe(null);
  });
});
