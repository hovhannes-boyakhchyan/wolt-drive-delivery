import type { OutboxRow, OutboxStore } from '@bringit/nestjs-kafka';
import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';

import { PrismaService } from '../database/prisma';

@Injectable()
export class PrismaOutboxStore implements OutboxStore {
  constructor(private readonly prisma: PrismaService) {}

  async enqueue(input: { topic: string; key: string | null; payload: unknown }): Promise<void> {
    await this.enqueueInTx(this.prisma, input);
  }

  async enqueueInTx(
    tx: Prisma.TransactionClient,
    input: { topic: string; key: string | null; payload: unknown },
  ): Promise<void> {
    await tx.outboxEvent.create({
      data: {
        topic: input.topic,
        key: input.key ?? '',
        payload: input.payload as Prisma.InputJsonValue,
      },
    });
  }

  async readPending(limit: number): Promise<OutboxRow[]> {
    const rows = await this.prisma.outboxEvent.findMany({
      where: { publishedAt: null },
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
      take: limit,
    });

    return rows.map((row) => ({
      id: row.id,
      topic: row.topic,
      key: row.key || null,
      payload: row.payload,
    }));
  }

  async markPublished(id: string): Promise<void> {
    await this.prisma.outboxEvent.update({
      where: { id },
      data: { publishedAt: new Date() },
    });
  }

  async markFailed(id: string, error: string): Promise<void> {
    await this.prisma.outboxEvent.update({
      where: { id },
      data: { attempts: { increment: 1 }, lastError: error },
    });
  }
}
