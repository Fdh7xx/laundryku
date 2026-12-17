import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const connectionString = process.env.DATABASE_URL || "postgresql://postgres:password@localhost:5432/laundry_ku_db?sslmode=disable";

// For query client
const queryClient = postgres(connectionString);

export const db = drizzle(queryClient, { schema });
