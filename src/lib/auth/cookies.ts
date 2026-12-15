import { NextResponse } from "next/server";
import { accessTokenLifetimeSeconds, refreshTokenLifetimeSeconds } from "./tokens";
import { ACCESS_COOKIE, REFRESH_COOKIE } from "./cookie-names";

export { ACCESS_COOKIE, REFRESH_COOKIE } from "./cookie-names";
const secure = process.env.NODE_ENV === "production";

export function setAuthCookies(response: NextResponse, accessToken: string, refreshToken: string): void {
  response.cookies.set(ACCESS_COOKIE, accessToken, {
    httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: accessTokenLifetimeSeconds,
  });
  response.cookies.set(REFRESH_COOKIE, refreshToken, {
    httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: refreshTokenLifetimeSeconds,
  });
}

export function clearAuthCookies(response: NextResponse): void {
  response.cookies.set(ACCESS_COOKIE, "", { httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: 0 });
  response.cookies.set(REFRESH_COOKIE, "", { httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: 0 });
}
