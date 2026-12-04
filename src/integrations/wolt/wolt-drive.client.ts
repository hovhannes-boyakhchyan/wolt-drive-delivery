import { BringitHttpClient } from '@bringit/nestjs-http';
import { HttpException, Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import type { EnvVars } from '../../config';
import { WOLT_ERRORS } from '../../shared/constants';
import { describeWoltError, parseWoltErrorBody, toWoltException } from './wolt-drive.errors';
import type {
  WoltCancelOrderResponse,
  WoltCreateDeliveryRequest,
  WoltCreateDeliveryResponse,
  WoltCreateWebhookRequest,
  WoltDeliveryFeeRequest,
  WoltDeliveryFeeResponse,
  WoltDeliveryOrderRequest,
  WoltDeliveryOrderResponse,
  WoltShipmentPromiseRequest,
  WoltShipmentPromiseResponse,
  WoltWebhookResponse,
} from './wolt-drive.types';

type HttpMethod = 'get' | 'post' | 'patch';

@Injectable()
export class WoltDriveClient {
  private readonly logger = new Logger(WoltDriveClient.name);
  private readonly http: BringitHttpClient;

  constructor(config: ConfigService<EnvVars, true>) {
    this.http = new BringitHttpClient({
      baseURL: config.getOrThrow('WOLT_API_BASE_URL'),
      timeoutMs: config.getOrThrow('WOLT_TIMEOUT_MS'),
      serviceName: 'wolt-drive',
      unwrapDataEnvelope: false,
    });
  }

  async createShipmentPromise(
    venueId: string,
    apiToken: string,
    request: WoltShipmentPromiseRequest,
  ): Promise<WoltShipmentPromiseResponse> {
    const path = `/v1/venues/${venueId}/shipment-promises`;
    try {
      return await this.request<WoltShipmentPromiseResponse>('post', path, apiToken, request);
    } catch (err) {
      if (err instanceof ServiceUnavailableException) {
        return this.request<WoltShipmentPromiseResponse>('post', path, apiToken, request);
      }
      throw err;
    }
  }

  async createVenuefulDelivery(
    venueId: string,
    apiToken: string,
    request: WoltCreateDeliveryRequest,
  ): Promise<WoltCreateDeliveryResponse> {
    return this.request<WoltCreateDeliveryResponse>(
      'post',
      `/v1/venues/${venueId}/deliveries`,
      apiToken,
      request,
    );
  }

  async getDeliveryFee(
    merchantId: string,
    apiToken: string,
    request: WoltDeliveryFeeRequest,
  ): Promise<WoltDeliveryFeeResponse> {
    const path = `/merchants/${merchantId}/delivery-fee`;
    try {
      return await this.request<WoltDeliveryFeeResponse>('post', path, apiToken, request);
    } catch (err) {
      if (err instanceof ServiceUnavailableException) {
        return this.request<WoltDeliveryFeeResponse>('post', path, apiToken, request);
      }
      throw err;
    }
  }

  async createVenuelessDelivery(
    merchantId: string,
    apiToken: string,
    request: WoltDeliveryOrderRequest,
  ): Promise<WoltDeliveryOrderResponse> {
    return this.request<WoltDeliveryOrderResponse>(
      'post',
      `/merchants/${merchantId}/delivery-order`,
      apiToken,
      request,
    );
  }

  async listWebhooks(merchantId: string, apiToken: string): Promise<WoltWebhookResponse[]> {
    return this.request<WoltWebhookResponse[]>(
      'get',
      `/v1/merchants/${merchantId}/webhooks`,
      apiToken,
    );
  }

  async createWebhook(
    merchantId: string,
    apiToken: string,
    request: WoltCreateWebhookRequest,
  ): Promise<WoltWebhookResponse> {
    return this.request<WoltWebhookResponse>(
      'post',
      `/v1/merchants/${merchantId}/webhooks`,
      apiToken,
      request,
    );
  }

  async cancelOrder(
    woltOrderReferenceId: string,
    apiToken: string,
    reason: string,
  ): Promise<WoltCancelOrderResponse> {
    return this.request<WoltCancelOrderResponse>(
      'patch',
      `/order/${woltOrderReferenceId}/status/cancel`,
      apiToken,
      { reason },
    );
  }

  private async request<T>(
    method: HttpMethod,
    path: string,
    apiToken: string,
    body?: unknown,
  ): Promise<T> {
    const ctx = { headers: { Authorization: `Bearer ${apiToken}` } };
    try {
      return method === 'get'
        ? await this.http.get<T>(path, ctx)
        : await this.http[method]<T>(path, body, ctx);
    } catch (err) {
      this.rethrowMapped(err, `${method.toUpperCase()} ${path}`);
    }
  }

  private rethrowMapped(err: unknown, requestLabel: string): never {
    if (!(err instanceof HttpException)) {
      this.logger.warn(`Wolt Drive request failed: ${requestLabel} -> ${String(err)}`);
      throw new ServiceUnavailableException(WOLT_ERRORS.UNAVAILABLE);
    }

    const status = err.getStatus();
    const body = parseWoltErrorBody(err);
    this.logger.warn(
      `Wolt Drive request failed: ${requestLabel} -> ${status} ${describeWoltError(body)}`.trim(),
    );
    throw toWoltException(status, body);
  }
}
