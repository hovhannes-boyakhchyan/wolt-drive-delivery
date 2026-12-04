import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';

import { WoltDriveClient } from './wolt-drive.client';
import { WoltWebhookJwtGuard } from './wolt-webhook-jwt.guard';
import { WoltWebhookRegistrar } from './wolt-webhook-registrar';

@Module({
  imports: [JwtModule.register({})],
  providers: [WoltDriveClient, WoltWebhookJwtGuard, WoltWebhookRegistrar],
  exports: [JwtModule, WoltDriveClient, WoltWebhookJwtGuard, WoltWebhookRegistrar],
})
export class WoltModule {}
