import {
  KAFKA_TOPICS,
  type ProviderDeliveryEvent,
  providerDeliveryEventSchema,
  toPrismaJson,
} from '@bringit/kafka-contracts';
import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';

import { PrismaOutboxStore } from './prisma-outbox.store';

export type ProviderDeliveryEventInput = Omit<ProviderDeliveryEvent, 'occurredAt' | 'provider'>;

@Injectable()
export class ProviderDeliveryEventsPublisher {
  private readonly topic = KAFKA_TOPICS.providerDeliveryEvents;

  constructor(private readonly outboxStore: PrismaOutboxStore) {}

  async enqueue(tx: Prisma.TransactionClient, input: ProviderDeliveryEventInput): Promise<void> {
    const event = providerDeliveryEventSchema.parse({
      ...input,
      provider: 'WOLT',
      occurredAt: new Date().toISOString(),
    } satisfies ProviderDeliveryEvent);

    await this.outboxStore.enqueueInTx(tx, {
      topic: this.topic,
      key: event.dispatchProviderDeliveryId,
      payload: toPrismaJson(event),
    });
  }
}
