import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import type { EnvVars } from '../../config';
import { WoltDriveClient } from './wolt-drive.client';

@Injectable()
export class WoltWebhookRegistrar {
  private readonly callbackUrl: string;
  private readonly clientSecret: string;

  constructor(
    private readonly client: WoltDriveClient,
    config: ConfigService<EnvVars, true>,
  ) {
    this.callbackUrl = config.getOrThrow('WOLT_WEBHOOK_CALLBACK_URL');
    this.clientSecret = config.getOrThrow('WOLT_WEBHOOK_SECRET');
  }

  async ensureRegistered(woltMerchantId: string, apiToken: string): Promise<void> {
    const webhooks = await this.client.listWebhooks(woltMerchantId, apiToken);

    if (webhooks.some((webhook) => webhook.callback_url === this.callbackUrl)) {
      return;
    }

    await this.client.createWebhook(woltMerchantId, apiToken, {
      callback_url: this.callbackUrl,
      client_secret: this.clientSecret,
    });
  }
}
