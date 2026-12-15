import { NextRequest, NextResponse } from "next/server";
import { REFRESH_COOKIE, clearAuthCookies } from "@/lib/auth/cookies";
import { hashRefreshToken } from "@/lib/auth/tokens";
import { revokeRefreshToken } from "@/lib/data/users";

export async function POST(request: NextRequest): Promise<Response> {
  const token = request.cookies.get(REFRESH_COOKIE)?.value;
  if (token) {
    try {
      await revokeRefreshToken(hashRefreshToken(token));
    } catch (error) {
      console.error("Logout token cleanup failed", error);
    }
  }
  const response = NextResponse.json({ ok: true });
  clearAuthCookies(response);
  return response;
}
