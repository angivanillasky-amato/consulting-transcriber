import { describe, expect, it } from "vitest";
import { getSafeRedirectPath, isPublicPath } from "./auth-rules";

describe("isPublicPath", () => {
  it.each(["/login", "/auth/callback", "/auth/signout", "/privacy"])(
    "allows %s without login",
    (path) => {
      expect(isPublicPath(path)).toBe(true);
    },
  );

  it.each(["/", "/admin", "/transcriptions/123", "/login-fake", "/authx"])(
    "requires login for %s",
    (path) => {
      expect(isPublicPath(path)).toBe(false);
    },
  );

  it("allows sub-paths of a public path only after a slash", () => {
    expect(isPublicPath("/privacy/cookies")).toBe(true);
    expect(isPublicPath("/privacyx")).toBe(false);
  });
});

describe("getSafeRedirectPath", () => {
  it("keeps a same-site relative path", () => {
    expect(getSafeRedirectPath("/transcriptions/42?tab=text")).toBe("/transcriptions/42?tab=text");
  });

  it.each([
    null,
    undefined,
    "",
    "https://evil.example",
    "//evil.example",
    "/\\evil.example",
    "\\\\evil.example",
    "javascript:alert(1)",
    "transcriptions",
    "/login",
    "/auth/callback?code=x",
    "/auth/signout",
    "/..//evil.example",
    "/%2e%2e//evil.example",
  ])("falls back to home for %s", (value) => {
    expect(getSafeRedirectPath(value)).toBe("/");
  });
});
