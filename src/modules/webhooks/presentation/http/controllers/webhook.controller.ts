import { Controller, HttpCode, HttpStatus, Post, Req, UseGuards } from '@nestjs/common';

import { WoltWebhookJwtGuard, type WoltWebhookRequest } from '../../../../../integrations/wolt';
import { WebhookService } from '../../../application/services';

@Controller('webhooks')
export class WebhookController {
  constructor(private readonly webhooks: WebhookService) {}

  @Post()
  @UseGuards(WoltWebhookJwtGuard)
  @HttpCode(HttpStatus.OK)
  handle(@Req() request: WoltWebhookRequest): Promise<void> {
    return this.webhooks.handle(request.woltEvent);
  }
}
