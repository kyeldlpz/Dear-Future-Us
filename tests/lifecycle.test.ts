import { describe, expect, it } from "vitest";
import {
  canAcceptContributions,
  canRevealCapsule,
  deriveLifecycleStatus,
} from "@/lib/lifecycle";

const baseCapsule = {
  lifecycle_status: "accepting" as const,
  opens_at: "2026-12-20T00:00:00.000Z",
  closes_at: "2027-01-31T15:59:59.000Z",
  reveals_at: "2027-12-31T12:00:00.000Z",
  early_closed_at: null,
  opened_at: null,
  archived_at: null,
};

describe("Authoritative capsule lifecycle", () => {
  it("allows contributions while within the open window", () => {
    const now = new Date("2026-12-31T04:00:00.000Z");
    expect(deriveLifecycleStatus(baseCapsule, now)).toBe("accepting");
    expect(canAcceptContributions(baseCapsule, now)).toBe(true);
    expect(canRevealCapsule(baseCapsule, now)).toBe(false);
  });

  it("rejects contributions after the deadline even if DB status says accepting", () => {
    const afterClose = new Date("2027-02-01T00:00:00.000Z");
    expect(deriveLifecycleStatus(baseCapsule, afterClose)).toBe("sealed");
    expect(canAcceptContributions(baseCapsule, afterClose)).toBe(false);
    expect(canRevealCapsule(baseCapsule, afterClose)).toBe(false);
  });

  it("prevents premature reveal even if DB status were flipped to opened", () => {
    const beforeReveal = new Date("2027-12-31T11:59:59.000Z");
    const tampered = { ...baseCapsule, lifecycle_status: "opened" as const };
    expect(canRevealCapsule(tampered, beforeReveal)).toBe(false);
    expect(deriveLifecycleStatus(tampered, beforeReveal)).toBe("sealed");
  });

  it("transitions to ready_to_open at exact Manila reveal timestamp (8:00 PM PHT / 12:00 UTC)", () => {
    const revealMoment = new Date("2027-12-31T12:00:00.000Z");
    expect(deriveLifecycleStatus(baseCapsule, revealMoment)).toBe("ready_to_open");
    expect(canRevealCapsule(baseCapsule, revealMoment)).toBe(true);
  });

  it("seals early when early_closed_at is set without revealing early", () => {
    const now = new Date("2026-12-31T04:00:00.000Z");
    const closed = { ...baseCapsule, early_closed_at: "2026-12-31T03:00:00.000Z" };
    expect(deriveLifecycleStatus(closed, now)).toBe("sealed");
    expect(canAcceptContributions(closed, now)).toBe(false);
    expect(canRevealCapsule(closed, now)).toBe(false);
  });
});
