import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';

import { PrismaService } from '../../../../infrastructure/database/prisma';
import {
  deliverySelectFields,
  type DeliveryType,
} from '../../../../infrastructure/database/prisma/select';

@Injectable()
export class DeliveryRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(data: Prisma.WoltDeliveryUncheckedCreateInput): Promise<DeliveryType> {
    return this.prisma.woltDelivery.create({ data, select: deliverySelectFields });
  }

  findByDispatchProviderDeliveryId(
    dispatchProviderDeliveryId: string,
  ): Promise<DeliveryType | null> {
    return this.prisma.woltDelivery.findUnique({
      where: { dispatchProviderDeliveryId },
      select: deliverySelectFields,
    });
  }

  findByWoltOrderReferenceId(woltOrderReferenceId: string): Promise<DeliveryType | null> {
    return this.prisma.woltDelivery.findUnique({
      where: { woltOrderReferenceId },
      select: deliverySelectFields,
    });
  }

  update(
    id: string,
    data: Prisma.WoltDeliveryUncheckedUpdateInput,
    tx: Prisma.TransactionClient = this.prisma,
  ): Promise<DeliveryType> {
    return tx.woltDelivery.update({ where: { id }, data, select: deliverySelectFields });
  }

  async updateIfNoWoltOrderReference(
    dispatchProviderDeliveryId: string,
    data: Prisma.WoltDeliveryUncheckedUpdateInput,
  ): Promise<boolean> {
    const { count } = await this.prisma.woltDelivery.updateMany({
      where: { dispatchProviderDeliveryId, woltOrderReferenceId: null },
      data,
    });
    return count > 0;
  }
}
