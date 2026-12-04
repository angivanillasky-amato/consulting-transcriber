import { NextResponse } from "next/server";

/** Redirect for responses that set or clear auth cookies: these must never be cached. */
export function redirectWithoutCache(url: URL, status: 303 | 307 = 307) {
  const response = NextResponse.redirect(url, { status });
  response.headers.set("Cache-Control", "private, no-store, max-age=0");
  return response;
}
