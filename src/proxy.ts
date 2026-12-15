import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";
import { ACCESS_COOKIE, REFRESH_COOKIE } from "./lib/auth/cookie-names";
import { getJwtSecret } from "./lib/env";

const PROTECTED_PAGE_PATHS = ["/analyze", "/add", "/account"];
const PROTECTED_API_PATHS = ["/api/expenses", "/api/account", "/api/auth/session"];

function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PAGE_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`)) ||
    PROTECTED_API_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

async function hasValidAccessToken(token: string): Promise<boolean> {
  try {
    await jwtVerify(token, getJwtSecret(), { algorithms: ["HS256"] });
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes("JWT_SECRET")) {
      console.error("JWT configuration error", error);
    }
    return false;
  }
}

export async function proxy(request: NextRequest): Promise<NextResponse> {
  const pathname = request.nextUrl.pathname;
  if (!isProtectedPath(pathname)) return NextResponse.next();

  const accessToken = request.cookies.get(ACCESS_COOKIE)?.value;
  if (accessToken && await hasValidAccessToken(accessToken)) return NextResponse.next();

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
  }

  const destination = request.cookies.has(REFRESH_COOKIE) ? "/session-refresh" : "/login";
  const redirectUrl = new URL(destination, request.url);
  redirectUrl.searchParams.set("next", `${pathname}${request.nextUrl.search}`);
  return NextResponse.redirect(redirectUrl);
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"] };
