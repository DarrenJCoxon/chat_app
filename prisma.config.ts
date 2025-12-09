// Prisma configuration for Supabase PostgreSQL
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // Use pooled connection for runtime queries (port 6543)
    // Direct URL for migrations is read from DIRECT_URL env var by Prisma CLI
    // Use process.env to avoid throwing during prisma generate when env vars aren't set
    url: process.env.DATABASE_URL ?? "postgresql://placeholder:placeholder@localhost:5432/placeholder",
  },
});
