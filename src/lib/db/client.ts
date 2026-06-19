import { Pool } from "pg";

const connectionString = process.env.DATABASE_URL ?? "";
const useSsl =
  connectionString.includes("neon.tech") ||
  connectionString.includes("sslmode=require");

const pool = new Pool({
  connectionString,
  ssl: useSsl ? { rejectUnauthorized: false } : false,
});

export default pool;
