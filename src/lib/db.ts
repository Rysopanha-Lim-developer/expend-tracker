import { Pool } from "pg";
import { getDatabaseCa, getDatabaseUrl } from "./env";
type QueryOutput<T> = { rows: T[]; rowCount: number | null };

const globalForPg = globalThis as typeof globalThis & { moneyGuardPool?: Pool };

function getPool(): Pool {
  if (!globalForPg.moneyGuardPool) {
    const connectionUrl = new URL(getDatabaseUrl());
    // pg gives URL SSL parameters precedence over the explicit CA configuration.
    for (const key of ["sslmode", "sslcert", "sslkey", "sslrootcert"]) connectionUrl.searchParams.delete(key);
    globalForPg.moneyGuardPool = new Pool({
      connectionString: connectionUrl.toString(),
      ssl: { ca: getDatabaseCa(), rejectUnauthorized: true },
      max: 5,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
    });
    globalForPg.moneyGuardPool.on("error", (error) => {
      console.error("Unexpected idle PostgreSQL client error", error);
    });
  }
  return globalForPg.moneyGuardPool;
}

export const db = {
  query: async <T = Record<string, unknown>>(text: string, values?: unknown[]): Promise<QueryOutput<T>> => {
    const result = await getPool().query(text, values);
    return result as QueryOutput<T>;
  },
};

export async function initializeDatabase(): Promise<void> {
  await db.query("select 1");
}
