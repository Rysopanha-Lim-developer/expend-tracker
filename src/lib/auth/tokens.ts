import { randomBytes, createHash } from "node:crypto";
import { SignJWT, jwtVerify } from "jose";
import { getJwtSecret } from "../env";

const ACCESS_TTL_SECONDS = 600;
const REFRESH_TTL_SECONDS = 60 * 60 * 24 * 30;

export async function signAccessToken(userId: string): Promise<string> {
  return new SignJWT({})
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime(`${ACCESS_TTL_SECONDS}s`)
    .sign(getJwtSecret());
}

export async function verifyAccessToken(token: string): Promise<{ userId: string } | null> {
  let secret: Uint8Array;
  try {
    secret = getJwtSecret();
  } catch (error) {
    console.error("JWT configuration error", error);
    return null;
  }
  try {
    const { payload } = await jwtVerify(token, secret, { algorithms: ["HS256"] });
    return typeof payload.sub === "string" ? { userId: payload.sub } : null;
  } catch { return null; }
}

export function createRefreshToken(): string {
  return randomBytes(48).toString("base64url");
}

export function hashRefreshToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export const refreshTokenLifetimeSeconds = REFRESH_TTL_SECONDS;
export const accessTokenLifetimeSeconds = ACCESS_TTL_SECONDS;
