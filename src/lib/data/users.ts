import { db } from "../db";

export type UserRow = {
  id: string;
  username: string;
  email: string;
  password_hash: string;
  refresh_token_hash: string | null;
  refresh_token_expires_at: Date | null;
};

export async function createUser(input: { username: string; email: string; passwordHash: string }): Promise<{ id: string; username: string }> {
  const { rows } = await db.query<{ id: string; username: string }>(
    "insert into public.users (username, email, password_hash) values ($1, $2, $3) returning id, username",
    [input.username, input.email, input.passwordHash],
  );
  return rows[0];
}

export async function findUserByEmail(email: string): Promise<UserRow | null> {
  const { rows } = await db.query<UserRow>(
    "select id, username, email, password_hash, refresh_token_hash, refresh_token_expires_at from public.users where email = $1 limit 1",
    [email],
  );
  return rows[0] ?? null;
}

export async function saveRefreshToken(userId: string, tokenHash: string, expiresAt: Date): Promise<void> {
  await db.query("update public.users set refresh_token_hash = $2, refresh_token_expires_at = $3 where id = $1", [userId, tokenHash, expiresAt]);
}

export async function rotateRefreshToken(oldHash: string, newHash: string, expiresAt: Date): Promise<{ id: string } | null> {
  const { rows } = await db.query<{ id: string }>(
    `update public.users
     set refresh_token_hash = $2, refresh_token_expires_at = $3
     where refresh_token_hash = $1 and refresh_token_expires_at > now()
     returning id`,
    [oldHash, newHash, expiresAt],
  );
  return rows[0] ?? null;
}

export async function revokeRefreshToken(tokenHash: string): Promise<void> {
  await db.query("update public.users set refresh_token_hash = null, refresh_token_expires_at = null where refresh_token_hash = $1", [tokenHash]);
}
