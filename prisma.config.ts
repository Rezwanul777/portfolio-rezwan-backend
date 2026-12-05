import 'dotenv/config';
import { defineConfig } from 'prisma/config';

/**
 * Prisma 7 configuration. The runtime client gets its connection from the
 * `@prisma/adapter-pg` driver adapter (see src/config/prisma.ts); this file
 * supplies the URL for migrations and Prisma Studio.
 */
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  datasource: {
    url: process.env.DATABASE_URL ?? '',
  },
});
