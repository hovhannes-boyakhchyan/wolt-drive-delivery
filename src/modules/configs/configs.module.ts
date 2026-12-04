import { Module } from '@nestjs/common';

import { WoltModule } from '../../integrations/wolt';
import { ConfigsService, LocationResolverService } from './application/services';
import { LocationConfigRepository, MerchantConfigRepository } from './infrastructure/repositories';
import { ConfigsController } from './presentation/http/controllers';

@Module({
  imports: [WoltModule],
  controllers: [ConfigsController],
  providers: [
    MerchantConfigRepository,
    LocationConfigRepository,
    ConfigsService,
    LocationResolverService,
  ],
  exports: [LocationResolverService],
})
export class ConfigsModule {}
