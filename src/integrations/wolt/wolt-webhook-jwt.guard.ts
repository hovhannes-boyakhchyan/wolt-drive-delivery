import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';

import type { EnvVars } from '../../config';
import type { WoltWebhookPayload } from './wolt-drive.types';

export interface WoltWebhookRequest extends Request {
  woltEvent: WoltWebhookPayload;
}

@Injectable()
export class WoltWebhookJwtGuard implements CanActivate {
  private readonly webhookSecret: string;

  constructor(
    private readonly jwtService: JwtService,
    config: ConfigService<EnvVars, true>,
  ) {
    this.webhookSecret = config.getOrThrow('WOLT_WEBHOOK_SECRET');
  }

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<WoltWebhookRequest>();
    const token = (request.body as { token?: unknown } | undefined)?.token;

    if (typeof token !== 'string' || token.length === 0) {
      throw new UnauthorizedException('Missing webhook token');
    }

    try {
      request.woltEvent = this.jwtService.verify<WoltWebhookPayload>(token, {
        secret: this.webhookSecret,
        algorithms: ['HS256'],
      });
    } catch {
      throw new UnauthorizedException('Invalid webhook signature');
    }

    return true;
  }
}
