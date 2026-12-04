import { ObservabilityModule } from '@bringit/observability';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { validateEnv } from './config';
import { PrismaModule } from './infrastructure/database/prisma';
import { KafkaModule } from './infrastructure/kafka';
import { ConfigsModule } from './modules/configs/configs.module';
import { DeliveryModule } from './modules/delivery/delivery.module';
import { HealthModule } from './modules/health/health.module';
import { QuoteModule } from './modules/quote/quote.module';
import { WebhooksModule } from './modules/webhooks/webhooks.module';

const SERVICE_NAME = process.env.OTEL_SERVICE_NAME ?? 'wolt-delivery-service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: validateEnv,
    }),
    ObservabilityModule.forRoot({ service: SERVICE_NAME }),
    KafkaModule,
    PrismaModule,
    HealthModule,
    ConfigsModule,
    QuoteModule,
    DeliveryModule,
    WebhooksModule,
  ],
})
export class AppModule {}
