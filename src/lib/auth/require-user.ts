import { ACCESS_COOKIE } from "./cookie-names";
import { verifyAccessToken } from "./tokens";

export class AuthError extends Error {}

export async function requireUser(request: Request): Promise<{ userId: string }> {
  const cookieHeader = request.headers.get("cookie") ?? "";
  const token = cookieHeader.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${ACCESS_COOKIE}=`))?.slice(ACCESS_COOKIE.length + 1);
  if (!token) throw new AuthError("Unauthenticated");
  const user = await verifyAccessToken(token);
  if (!user) throw new AuthError("Unauthenticated");
  return user;
}
