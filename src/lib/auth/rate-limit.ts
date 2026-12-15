import { db } from "../db";

export type RateLimitRule = {
  key: string;
  /** Attempts allowed inside one window; reaching it starts a lock. */
  maxAttempts: number;
  windowSeconds: number;
  lockSeconds: number;
};

const FIFTEEN_MINUTES = 15 * 60;
const ONE_HOUR = 60 * 60;

/** Failed logins: 5 per email and 20 per IP within 15 minutes, then a 15-minute lock. */
export function loginRules(email: string, ip: string): { email: RateLimitRule; ip: RateLimitRule } {
  return {
    email: { key: `login-email:${email}`, maxAttempts: 5, windowSeconds: FIFTEEN_MINUTES, lockSeconds: FIFTEEN_MINUTES },
    ip: { key: `login-ip:${ip}`, maxAttempts: 20, windowSeconds: FIFTEEN_MINUTES, lockSeconds: FIFTEEN_MINUTES },
  };
}

/** Registration attempts: 5 per IP within an hour, then a one-hour lock. */
export function registerRule(ip: string): RateLimitRule {
  return { key: `register-ip:${ip}`, maxAttempts: 5, windowSeconds: ONE_HOUR, lockSeconds: ONE_HOUR };
}

/**
 * Client IP from the proxy headers set by the hosting platform (Vercel overwrites these).
 * Without a trusted proxy in front, these headers can be spoofed, so the per-email limit
 * is the one that protects each account.
 */
export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = forwarded || request.headers.get("x-real-ip")?.trim() || "unknown";
  return ip.toLowerCase().slice(0, 64);
}

/** Seconds until every given key is unlocked, or null when none is locked. */
export async function retryAfterSeconds(rules: RateLimitRule[]): Promise<number | null> {
  const { rows } = await db.query<{ retry: number | null }>(
    `select ceil(extract(epoch from max(locked_until) - now()))::int as retry
     from public.login_attempts
     where key = any($1::text[]) and locked_until > now()`,
    [rules.map((rule) => rule.key)],
  );
  const retry = rows[0]?.retry;
  return retry && retry > 0 ? retry : null;
}

/** Count one attempt against each rule, starting a lock when a rule reaches its limit. */
export async function recordAttempt(rules: RateLimitRule[]): Promise<void> {
  for (const rule of rules) {
    await db.query(
      `insert into public.login_attempts as a (key, attempts, window_started_at, locked_until)
       values ($1, 1, now(), case when $2::int <= 1 then now() + $4::int * interval '1 second' end)
       on conflict (key) do update set
         attempts = case when a.window_started_at <= now() - $3::int * interval '1 second' then 1 else a.attempts + 1 end,
         window_started_at = case when a.window_started_at <= now() - $3::int * interval '1 second' then now() else a.window_started_at end,
         locked_until = case
           when (case when a.window_started_at <= now() - $3::int * interval '1 second' then 1 else a.attempts + 1 end) >= $2::int
             then now() + $4::int * interval '1 second'
           else a.locked_until
         end`,
      [rule.key, rule.maxAttempts, rule.windowSeconds, rule.lockSeconds],
    );
  }
}

export async function clearAttempts(rules: RateLimitRule[]): Promise<void> {
  await db.query("delete from public.login_attempts where key = any($1::text[])", [rules.map((rule) => rule.key)]);
}

export function tooManyAttemptsResponse(retryAfter: number): Response {
  return Response.json(
    { error: "too_many_attempts", retryAfterSeconds: retryAfter },
    { status: 429, headers: { "Retry-After": String(retryAfter) } },
  );
}
