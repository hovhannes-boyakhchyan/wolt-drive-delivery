import { type BuildInfo, buildInfo } from '@bringit/observability';
import { Controller, Get } from '@nestjs/common';

import { PrismaService } from '../../../../infrastructure/database/prisma';

@Controller('health')
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('live')
  liveness(): { status: string } {
    return { status: 'ok' };
  }

  @Get('version')
  version(): BuildInfo {
    return buildInfo();
  }

  @Get('ready')
  async readiness(): Promise<{ status: string }> {
    await this.prisma.$queryRaw`SELECT 1`;
    return { status: 'ok' };
  }
}
