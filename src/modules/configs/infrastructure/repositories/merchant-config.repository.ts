import { Injectable } from '@nestjs/common';
import type { WoltIntegrationMode } from '@prisma/client';

import { PrismaService } from '../../../../infrastructure/database/prisma';
import {
  merchantConfigSelectFields,
  type MerchantConfigType,
} from '../../../../infrastructure/database/prisma/select';

@Injectable()
export class MerchantConfigRepository {
  constructor(private readonly prisma: PrismaService) {}

  findByBusinessId(businessId: string): Promise<MerchantConfigType | null> {
    return this.prisma.woltMerchantConfig.findUnique({
      where: { businessId },
      select: merchantConfigSelectFields,
    });
  }

  upsertByBusinessId(
    businessId: string,
    woltMerchantId: string,
    apiToken: string,
    mode: WoltIntegrationMode,
  ): Promise<MerchantConfigType> {
    return this.prisma.woltMerchantConfig.upsert({
      where: { businessId },
      create: { businessId, woltMerchantId, apiToken, mode },
      update: { woltMerchantId, apiToken, mode },
      select: merchantConfigSelectFields,
    });
  }

  setActiveByBusinessId(businessId: string, isActive: boolean): Promise<MerchantConfigType> {
    return this.prisma.woltMerchantConfig.update({
      where: { businessId },
      data: { isActive },
      select: merchantConfigSelectFields,
    });
  }
}
