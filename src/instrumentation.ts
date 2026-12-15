import { initializeDatabase } from "./lib/db";

export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME === "nodejs" && process.env.DB_URL) {
    try {
      await initializeDatabase();
    } catch (error) {
      console.error("Database startup check failed; the app will continue and database requests may fail until it is available.", error);
    }
  }
}
