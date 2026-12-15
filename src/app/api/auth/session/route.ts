import { AuthError, requireUser } from "@/lib/auth/require-user";
import { errorResponse } from "@/lib/http";

export async function GET(request: Request): Promise<Response> {
  try {
    const user = await requireUser(request);
    return Response.json({ userId: user.userId });
  } catch (error) {
    if (error instanceof AuthError) return errorResponse(401, "unauthenticated");
    console.error("Session lookup failed", error);
    return errorResponse(500, "internal_error");
  }
}
