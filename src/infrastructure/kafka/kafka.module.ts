import { KAFKA_TOPICS } from '@bringit/kafka-contracts';
import {
  KafkaModule as SharedKafkaModule,
  KafkaProducerService,
  OUTBOX_STORE,
  OutboxPoller,
  type OutboxStore,
} from '@bringit/nestjs-kafka';
import { Global, Module } from '@nestjs/common';

import { PrismaOutboxStore } from './prisma-outbox.store';
import { ProviderDeliveryEventsPublisher } from './provider-delivery-events.publisher';

const TOPICS_TO_ENSURE = [KAFKA_TOPICS.providerDeliveryEvents] as const;

@Global()
@Module({
  imports: [
    SharedKafkaModule.forRoot({
      serviceName: 'wolt-delivery-service',
      topicsToEnsure: TOPICS_TO_ENSURE,
    }),
  ],
  providers: [
    PrismaOutboxStore,
    { provide: OUTBOX_STORE, useExisting: PrismaOutboxStore },
    {
      provide: OutboxPoller,
      useFactory: (store: OutboxStore, producer: KafkaProducerService) =>
        new OutboxPoller(store, producer),
      inject: [OUTBOX_STORE, KafkaProducerService],
    },
    ProviderDeliveryEventsPublisher,
  ],
  exports: [ProviderDeliveryEventsPublisher],
})
export class KafkaModule {}
