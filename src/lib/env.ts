function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}

export const getDatabaseUrl = () => required("DB_URL");
export const getDatabaseCa = () => {
  const ca = required("DB_SSL_CA");
  return ca.replace(/\\n/g, "\n");
};
export const getJwtSecret = () => {
  const secret = required("JWT_SECRET");
  if (Buffer.byteLength(secret) < 32) throw new Error("JWT_SECRET must be at least 32 bytes");
  return new TextEncoder().encode(secret);
};
