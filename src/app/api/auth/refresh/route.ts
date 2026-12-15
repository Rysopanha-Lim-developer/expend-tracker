import { NextRequest, NextResponse } from "next/server";
import { REFRESH_COOKIE, setAuthCookies } from "@/lib/auth/cookies";
import { createRefreshToken, hashRefreshToken, refreshTokenLifetimeSeconds, signAccessToken } from "@/lib/auth/tokens";
import { rotateRefreshToken } from "@/lib/data/users";
import { errorResponse } from "@/lib/http";

export async function POST(request: NextRequest): Promise<Response> {
  const oldToken = request.cookies.get(REFRESH_COOKIE)?.value;
  if (!oldToken) return errorResponse(401, "unauthenticated");

  try {
    const nextRefreshToken = createRefreshToken();
    const user = await rotateRefreshToken(hashRefreshToken(oldToken), hashRefreshToken(nextRefreshToken), new Date(Date.now() + refreshTokenLifetimeSeconds * 1000));
    if (!user) return errorResponse(401, "unauthenticated");
    const accessToken = await signAccessToken(user.id);
    const response = NextResponse.json({ ok: true });
    setAuthCookies(response, accessToken, nextRefreshToken);
    return response;
  } catch (error) {
    console.error("Token refresh failed", error);
    return errorResponse(500, "internal_error");
  }
}
