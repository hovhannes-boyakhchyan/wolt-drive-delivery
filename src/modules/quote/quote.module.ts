import { Module } from '@nestjs/common';

import { WoltModule } from '../../integrations/wolt';
import { ConfigsModule } from '../configs/configs.module';
import { QuoteService } from './application/services';
import { QuoteRepository } from './infrastructure/repositories';
import { QuoteController } from './presentation/http/controllers';

@Module({
  imports: [ConfigsModule, WoltModule],
  controllers: [QuoteController],
  providers: [QuoteRepository, QuoteService],
  exports: [QuoteRepository],
})
export class QuoteModule {}
