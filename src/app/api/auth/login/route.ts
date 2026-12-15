import { NextResponse } from "next/server";
import { setAuthCookies } from "@/lib/auth/cookies";
import { dummyPasswordHash, verifyPassword } from "@/lib/auth/password";
import { clearAttempts, clientIp, loginRules, recordAttempt, retryAfterSeconds, tooManyAttemptsResponse } from "@/lib/auth/rate-limit";
import { createRefreshToken, hashRefreshToken, refreshTokenLifetimeSeconds, signAccessToken } from "@/lib/auth/tokens";
import { findUserByEmail, saveRefreshToken } from "@/lib/data/users";
import { errorResponse, readJson } from "@/lib/http";
import { loginSchema } from "@/lib/validation";

export async function POST(request: Request): Promise<Response> {
  const parsed = loginSchema.safeParse(await readJson(request));
  if (!parsed.success) return errorResponse(401, "invalid_credentials");

  try {
    // Limits are keyed by email, not user ID, so unknown emails are limited the same way.
    const rules = loginRules(parsed.data.email, clientIp(request));
    const retryAfter = await retryAfterSeconds([rules.email, rules.ip]);
    if (retryAfter) return tooManyAttemptsResponse(retryAfter);

    const user = await findUserByEmail(parsed.data.email);
    const validPassword = await verifyPassword(parsed.data.password, user?.password_hash ?? dummyPasswordHash());
    if (!user || !validPassword) {
      await recordAttempt([rules.email, rules.ip]);
      return errorResponse(401, "invalid_credentials");
    }

    await clearAttempts([rules.email]);
    const accessToken = await signAccessToken(user.id);
    const refreshToken = createRefreshToken();
    await saveRefreshToken(user.id, hashRefreshToken(refreshToken), new Date(Date.now() + refreshTokenLifetimeSeconds * 1000));
    const response = NextResponse.json({ id: user.id, username: user.username });
    setAuthCookies(response, accessToken, refreshToken);
    return response;
  } catch (error) {
    console.error("Login failed", error);
    return errorResponse(500, "internal_error");
  }
}
