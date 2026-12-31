import { describe, expect, it } from "vitest";
import { hashStringToSeed, seededRandom, formatInTimezone } from "@/lib/utils";

describe("Deterministic jar placement & timezone formatting", () => {
  it("produces identical placement values for the same seed", () => {
    const seed = hashStringToSeed("capsule-1:note-42");
    const r1 = seededRandom(seed);
    const r2 = seededRandom(seed);
    expect([r1(), r1(), r1()]).toEqual([r2(), r2(), r2()]);
  });

  it("keeps hashed seeds within signed 32-bit PostgreSQL integer range", () => {
    for (let i = 0; i < 200; i++) {
      const seed = hashStringToSeed(`capsule-${i}:user-${i * 17}:note-${i * 31}`);
      expect(seed).toBeGreaterThanOrEqual(0);
      expect(seed).toBeLessThanOrEqual(2_147_483_647);
    }
  });

  it("formats UTC reveal timestamp into Asia/Manila 8:00 PM Dec 31, 2027", () => {
    const formatted = formatInTimezone("2027-12-31T12:00:00.000Z", "Asia/Manila");
    expect(formatted).toContain("2027");
    expect(formatted).toContain("8:00");
  });
});
