// Prisma configuration for Supabase PostgreSQL
import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // Use pooled connection for runtime queries (port 6543)
    // Direct URL for migrations is read from DIRECT_URL env var by Prisma CLI
    url: env("DATABASE_URL"),
  },
});
