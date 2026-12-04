import { createPrismaPgAdapter, resolveDatabaseUrl } from '@bringit/nestjs-prisma';
import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  constructor(private readonly config: ConfigService) {
    const databaseUrl = config.get<string>('DATABASE_URL');
    if (!databaseUrl) {
      throw new Error('DATABASE_URL is not set');
    }

    const resolved = resolveDatabaseUrl(databaseUrl) ?? databaseUrl;
    process.env.DATABASE_URL = resolved;

    const adapter = createPrismaPgAdapter({ databaseUrl: resolved });

    super({ adapter, log: ['error', 'warn'] });
  }

  async onModuleInit(): Promise<void> {
    await this.$connect();
    await this.$queryRaw`SELECT 1`;
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}
