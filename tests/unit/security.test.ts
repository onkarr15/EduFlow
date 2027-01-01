import { beforeEach, describe, expect, it } from "vitest";
import { sanitizeNextPath } from "@/lib/auth/server";
import {
  checkRateLimit,
  getRateLimitBucketCount,
  resetRateLimitBuckets,
} from "@/lib/security/rate-limit";
import { resolveSafeStoragePath } from "@/lib/storage/local";

describe("Security regression tests", () => {
  beforeEach(() => {
    resetRateLimitBuckets();
  });

  it("blocks open redirects in sanitizeNextPath", () => {
    expect(sanitizeNextPath("/dashboard")).toBe("/dashboard");
    expect(sanitizeNextPath("/planner?tab=goals")).toBe("/planner?tab=goals");
    expect(sanitizeNextPath("//evil.com")).toBe("/dashboard");
    expect(sanitizeNextPath("https://evil.com")).toBe("/dashboard");
    expect(sanitizeNextPath("/\\evil.com")).toBe("/dashboard");
    expect(sanitizeNextPath("javascript:alert(1)")).toBe("/dashboard");
    expect(sanitizeNextPath(null)).toBe("/dashboard");
  });

  it("enforces sliding-window rate limits", () => {
    expect(checkRateLimit("login:test@example.com", 3, 60_000).allowed).toBe(
      true
    );
    expect(checkRateLimit("login:test@example.com", 3, 60_000).allowed).toBe(
      true
    );
    expect(checkRateLimit("login:test@example.com", 3, 60_000).allowed).toBe(
      true
    );
    const blocked = checkRateLimit("login:test@example.com", 3, 60_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
  });

  it("prunes expired rate-limit buckets to bound memory", () => {
    for (let i = 0; i < 505; i++) {
      checkRateLimit(`expired:${i}`, 1, -1);
    }
    checkRateLimit("fresh:key", 1, 60_000);
    expect(getRateLimitBucketCount()).toBeLessThan(10);
  });

  it("confines uploaded file paths strictly inside .uploads", () => {
    const safe = resolveSafeStoragePath("user-1/12345_notes.pdf");
    expect(safe).toContain(".uploads");
    expect(safe).toContain("notes.pdf");

    expect(() => resolveSafeStoragePath("C:/Windows/System32/cmd.exe")).toThrow();
  });
});
