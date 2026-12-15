import { NextResponse } from "next/server";
import { hashPassword } from "@/lib/auth/password";
import { clientIp, recordAttempt, registerRule, retryAfterSeconds, tooManyAttemptsResponse } from "@/lib/auth/rate-limit";
import { createUser } from "@/lib/data/users";
import { errorResponse, readJson, validationErrorResponse } from "@/lib/http";
import { registerSchema } from "@/lib/validation";

export async function POST(request: Request): Promise<Response> {
  const parsed = registerSchema.safeParse(await readJson(request));
  if (!parsed.success) return validationErrorResponse(parsed.error.issues);

  try {
    // Every valid attempt counts, including duplicates, to slow down account creation and email probing.
    const rule = registerRule(clientIp(request));
    const retryAfter = await retryAfterSeconds([rule]);
    if (retryAfter) return tooManyAttemptsResponse(retryAfter);
    await recordAttempt([rule]);

    const passwordHash = await hashPassword(parsed.data.password);
    const user = await createUser({ username: parsed.data.username, email: parsed.data.email, passwordHash });
    return NextResponse.json(user, { status: 201 });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "23505") {
      return errorResponse(409, "account_already_exists");
    }
    console.error("Registration failed", error);
    return errorResponse(500, "internal_error");
  }
}
