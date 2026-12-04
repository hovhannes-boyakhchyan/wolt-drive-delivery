import 'dotenv/config';
import { defineConfig, env } from 'prisma/config';
import { resolveDatabaseUrl } from '@bringit/nestjs-prisma';

function getDatasourceUrl() {
  return resolveDatabaseUrl(env('DATABASE_URL'));
}

export default defineConfig({
  schema: 'prisma/schema/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  datasource: {
    url: getDatasourceUrl(),
  },
});
