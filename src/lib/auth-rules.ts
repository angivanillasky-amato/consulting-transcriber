/**
 * Pure access rules shared by the proxy, the login page and the auth callback.
 * No framework imports here, so the rules are easy to test.
 */

/** Pages reachable without login. Everything else requires an allowed, signed-in user. */
// "/auth" covers the OAuth callback and sign-out (which must work with an expired session).
const PUBLIC_PATHS = ["/login", "/auth", "/privacy"] as const;

export function isPublicPath(pathname: string): boolean {
  return PUBLIC_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

const HOME_PATH = "/";
const PLACEHOLDER_ORIGIN = "http://placeholder.invalid";

/**
 * Returns the in-app path to open after login, or the home page when the
 * requested target is missing, external or a login/auth page (prevents open redirects).
 */
export function getSafeRedirectPath(target: string | null | undefined): string {
  if (!target || !target.startsWith("/") || target.includes("\\")) {
    return HOME_PATH;
  }
  const url = new URL(target, PLACEHOLDER_ORIGIN);
  // A path like "/..//evil.example" normalizes to "//evil.example", which browsers
  // treat as another site: reject any result that starts with two slashes.
  if (
    url.origin !== PLACEHOLDER_ORIGIN ||
    url.pathname.startsWith("//") ||
    isPublicPath(url.pathname)
  ) {
    return HOME_PATH;
  }
  return `${url.pathname}${url.search}`;
}
