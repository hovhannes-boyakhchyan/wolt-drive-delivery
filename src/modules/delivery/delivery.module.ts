import { Module } from '@nestjs/common';

import { WoltModule } from '../../integrations/wolt';
import { ConfigsModule } from '../configs/configs.module';
import { QuoteModule } from '../quote/quote.module';
import { DeliveryService } from './application/services';
import { DeliveryRepository } from './infrastructure/repositories';
import { DeliveryController } from './presentation/http/controllers';

@Module({
  imports: [ConfigsModule, QuoteModule, WoltModule],
  controllers: [DeliveryController],
  providers: [DeliveryRepository, DeliveryService],
  exports: [DeliveryRepository],
})
export class DeliveryModule {}
