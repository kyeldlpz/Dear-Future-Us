import { describe, it, expect } from "vitest";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

describe("rate-limit", () => {
  it("allows requests within the limit and blocks excess requests", () => {
    const key = `test-rl-${Date.now()}-${Math.random()}`;
    const first = checkRateLimit(key, 2, 60_000);
    const second = checkRateLimit(key, 2, 60_000);
    const third = checkRateLimit(key, 2, 60_000);

    expect(first.allowed).toBe(true);
    expect(second.allowed).toBe(true);
    expect(third.allowed).toBe(false);
    expect(third.retryAfterSec).toBeGreaterThanOrEqual(1);
  });

  it("extracts client IP from x-forwarded-for safely", () => {
    const req = new Request("http://localhost:3000", {
      headers: { "x-forwarded-for": "203.0.113.10, 10.0.0.1" },
    });
    expect(getClientIp(req)).toBe("203.0.113.10");

    const fallbackReq = new Request("http://localhost:3000");
    expect(getClientIp(fallbackReq)).toBe("unknown");
  });
});
