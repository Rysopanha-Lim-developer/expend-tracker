import bcrypt from "bcryptjs";

const BCRYPT_ROUNDS = 12;
const DUMMY_PASSWORD_HASH = "$2b$12$BmV7107M2pIl/oSEgoT5r.XqrrcbLIuJoV3Iag.UFNSxHRrPp6tze";

export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}

export function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function dummyPasswordHash(): string {
  return DUMMY_PASSWORD_HASH;
}
