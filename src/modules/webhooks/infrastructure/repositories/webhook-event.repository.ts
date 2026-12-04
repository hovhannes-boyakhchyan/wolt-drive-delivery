import { Injectable } from '@nestjs/common';
import { Prisma, type WoltWebhookEvent } from '@prisma/client';

import { PrismaService } from '../../../../infrastructure/database/prisma';

const UNIQUE_CONSTRAINT_VIOLATION = 'P2002';

@Injectable()
export class WebhookEventRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findOrCreate(
    data: Prisma.WoltWebhookEventUncheckedCreateInput,
  ): Promise<{ event: WoltWebhookEvent; created: boolean }> {
    try {
      return { event: await this.prisma.woltWebhookEvent.create({ data }), created: true };
    } catch (err) {
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === UNIQUE_CONSTRAINT_VIOLATION
      ) {
        const event = await this.prisma.woltWebhookEvent.findUniqueOrThrow({
          where: { eventKey: data.eventKey },
        });
        return { event, created: false };
      }
      throw err;
    }
  }

  markProcessed(id: string, tx: Prisma.TransactionClient = this.prisma): Promise<WoltWebhookEvent> {
    return tx.woltWebhookEvent.update({
      where: { id },
      data: { processedAt: new Date() },
    });
  }
}
