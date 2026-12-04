import { Module } from '@nestjs/common';

import { WoltModule } from '../../integrations/wolt';
import { DeliveryModule } from '../delivery/delivery.module';
import { WebhookService } from './application/services';
import { WebhookEventRepository } from './infrastructure/repositories';
import { WebhookController } from './presentation/http/controllers';

@Module({
  imports: [DeliveryModule, WoltModule],
  controllers: [WebhookController],
  providers: [WebhookEventRepository, WebhookService],
})
export class WebhooksModule {}
