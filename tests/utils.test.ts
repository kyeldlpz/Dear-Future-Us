import { describe, expect, it } from "vitest";
import { hashStringToSeed, seededRandom, formatInTimezone } from "@/lib/utils";

describe("Deterministic jar placement & timezone formatting", () => {
  it("produces identical placement values for the same seed", () => {
    const seed = hashStringToSeed("capsule-1:note-42");
    const r1 = seededRandom(seed);
    const r2 = seededRandom(seed);
    expect([r1(), r1(), r1()]).toEqual([r2(), r2(), r2()]);
  });

  it("formats UTC reveal timestamp into Asia/Manila 8:00 PM Dec 31, 2027", () => {
    const formatted = formatInTimezone("2027-12-31T12:00:00.000Z", "Asia/Manila");
    expect(formatted).toContain("2027");
    expect(formatted).toContain("8:00");
  });
});
