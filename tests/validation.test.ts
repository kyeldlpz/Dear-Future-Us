import { describe, expect, it } from "vitest";
import { createCapsuleSchema, submitContributionSchema } from "@/lib/validation";

describe("Validation & privacy defaults", () => {
  it("accepts a valid 2027 capsule with Manila default timezone", () => {
    const parsed = createCapsuleSchema.safeParse({
      title: "Barkada 2027",
      opens_at: "2026-12-31T00:00:00+08:00",
      closes_at: "2027-01-31T23:59:00+08:00",
      reveals_at: "2027-12-31T20:00:00+08:00",
      allowed_categories: ["resolutions", "delulu"],
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.timezone).toBe("Asia/Manila");
    }
  });

  it("rejects reveal date earlier than submission deadline", () => {
    const parsed = createCapsuleSchema.safeParse({
      title: "Bad Dates",
      opens_at: "2026-12-31T00:00:00+08:00",
      closes_at: "2027-02-01T23:59:00+08:00",
      reveals_at: "2027-01-15T20:00:00+08:00",
      allowed_categories: ["resolutions"],
    });
    expect(parsed.success).toBe(false);
  });

  it("requires explicit consent when a prediction targets a specific member", () => {
    const parsed = submitContributionSchema.safeParse({
      category: "predictions",
      visibility: "shared",
      body: "They will finally get promoted!",
      idempotency_key: "idem-key-123456",
      target_member_id: "11111111-1111-1111-1111-111111111111",
      target_consent_granted: false,
    });
    expect(parsed.success).toBe(false);
  });

  it("accepts anonymous contribution with valid idempotency key", () => {
    const parsed = submitContributionSchema.safeParse({
      category: "future_self",
      visibility: "anonymous",
      body: "I hope we're all still laughing together.",
      idempotency_key: "idem-key-999999",
    });
    expect(parsed.success).toBe(true);
  });
});
