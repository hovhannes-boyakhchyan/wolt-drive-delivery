import {
  DISPATCH_ERRORS,
  type ProviderCreateDeliveryRequest,
  type ProviderDeliveryResponse,
} from '@bringit/contracts';
import {
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { WoltDeliveryStatus } from '@prisma/client';

import { PrismaService } from '../../../../infrastructure/database/prisma';
import type {
  DeliveryType,
  LocationCredentialsType,
  QuoteType,
} from '../../../../infrastructure/database/prisma/select';
import { ProviderDeliveryEventsPublisher } from '../../../../infrastructure/kafka';
import {
  toWoltLocation,
  toWoltTiming,
  WOLT_CURRENCY,
  WoltDriveClient,
  type WoltParcel,
} from '../../../../integrations/wolt';
import { WOLT_ERRORS } from '../../../../shared/constants';
import { toDate } from '../../../../shared/utils';
import {
  LocationResolverService,
  type VenuefulLocation,
} from '../../../configs/application/services';
import { QuoteRepository } from '../../../quote/infrastructure/repositories';
import { isTerminalStatus, toCoarseStatus } from '../../domain';
import { DeliveryRepository } from '../../infrastructure/repositories';

interface CreatedDelivery {
  woltOrderReferenceId: string;
  trackingUrl?: string;
  pickupEta?: Date;
  dropoffEta?: Date;
}

@Injectable()
export class DeliveryService {
  private readonly logger = new Logger(DeliveryService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly locationResolver: LocationResolverService,
    private readonly client: WoltDriveClient,
    private readonly quotes: QuoteRepository,
    private readonly deliveries: DeliveryRepository,
    private readonly events: ProviderDeliveryEventsPublisher,
  ) {}

  async create(request: ProviderCreateDeliveryRequest): Promise<ProviderDeliveryResponse> {
    const existingDelivery = await this.deliveries.findByDispatchProviderDeliveryId(
      request.dispatchProviderDeliveryId,
    );
    if (existingDelivery?.woltOrderReferenceId) {
      return this.toResponse(existingDelivery, existingDelivery.woltOrderReferenceId);
    }

    const location = await this.locationResolver.resolveActiveCredentials(request.locationId);
    const quote = await this.resolveValidQuote(request.providerQuoteId);
    const delivery =
      existingDelivery ?? (await this.createPendingDelivery(request, quote, location));

    try {
      const created = this.locationResolver.isVenueful(location)
        ? await this.createVenuefulDelivery(location, quote, request)
        : await this.createVenuelessDelivery(location, request);

      const updated = await this.deliveries.update(delivery.id, {
        woltOrderReferenceId: created.woltOrderReferenceId,
        trackingUrl: created.trackingUrl,
        pickupEta: created.pickupEta,
        dropoffEta: created.dropoffEta,
      });

      return this.toResponse(updated, created.woltOrderReferenceId);
    } catch (err) {
      await this.markFailed(request.dispatchProviderDeliveryId, err);
      throw err;
    }
  }

  async cancel(providerDeliveryId: string, reason: string): Promise<ProviderDeliveryResponse> {
    const delivery = await this.deliveries.findByWoltOrderReferenceId(providerDeliveryId);

    if (!delivery) {
      throw new NotFoundException(WOLT_ERRORS.DELIVERY_NOT_FOUND);
    }
    if (isTerminalStatus(delivery.status)) {
      return this.toResponse(delivery, providerDeliveryId);
    }

    const location = await this.locationResolver.resolveActiveCredentials(delivery.locationId);

    try {
      await this.client.cancelOrder(providerDeliveryId, location.merchantConfig.apiToken, reason);
    } catch (err) {
      if (err instanceof UnprocessableEntityException || err instanceof ConflictException) {
        throw new ConflictException(DISPATCH_ERRORS.PROVIDER_CANCEL_WINDOW_PASSED);
      }
      throw err;
    }

    const canceled = await this.prisma.$transaction(async (tx) => {
      const updated = await this.deliveries.update(
        delivery.id,
        { status: WoltDeliveryStatus.CANCELED, statusReason: reason },
        tx,
      );

      await this.events.enqueue(tx, {
        eventType: 'provider-delivery.canceled',
        eventId: `cancel:${providerDeliveryId}`,
        dispatchProviderDeliveryId: updated.dispatchProviderDeliveryId,
        providerDeliveryId,
        locationId: updated.locationId,
        status: toCoarseStatus(WoltDeliveryStatus.CANCELED),
        providerStatus: WoltDeliveryStatus.CANCELED,
        statusReason: reason,
      });

      return updated;
    });

    return this.toResponse(canceled, providerDeliveryId);
  }

  private createPendingDelivery(
    request: ProviderCreateDeliveryRequest,
    quote: QuoteType,
    location: LocationCredentialsType,
  ): Promise<DeliveryType> {
    return this.deliveries.create({
      dispatchProviderDeliveryId: request.dispatchProviderDeliveryId,
      quoteId: quote.id,
      locationId: request.locationId,
      orderId: request.orderId,
      woltVenueId: location.woltVenueId,
      status: WoltDeliveryStatus.PENDING,
    });
  }

  private async markFailed(dispatchProviderDeliveryId: string, err: unknown): Promise<void> {
    const failed = await this.deliveries.updateIfNoWoltOrderReference(dispatchProviderDeliveryId, {
      status: WoltDeliveryStatus.FAILED,
      statusReason: err instanceof Error ? err.message : String(err),
    });
    this.logger.warn(
      failed
        ? `Wolt delivery ${dispatchProviderDeliveryId} creation failed`
        : `Wolt delivery ${dispatchProviderDeliveryId} creation failed after a webhook linked it, status kept`,
    );
  }

  private async resolveValidQuote(providerQuoteId: string): Promise<QuoteType> {
    const quote = await this.quotes.findById(providerQuoteId);

    if (!quote) {
      throw new NotFoundException(WOLT_ERRORS.QUOTE_NOT_FOUND);
    }
    if (quote.validUntil && quote.validUntil.getTime() <= Date.now()) {
      throw new ConflictException(DISPATCH_ERRORS.PROVIDER_QUOTE_EXPIRED);
    }

    return quote;
  }

  private async createVenuefulDelivery(
    location: VenuefulLocation,
    quote: QuoteType,
    request: ProviderCreateDeliveryRequest,
  ): Promise<CreatedDelivery> {
    if (!quote.woltShipmentPromiseId) {
      throw new ConflictException(WOLT_ERRORS.QUOTE_MODE_MISMATCH);
    }

    const created = await this.client.createVenuefulDelivery(
      location.woltVenueId,
      location.merchantConfig.apiToken,
      {
        shipment_promise_id: quote.woltShipmentPromiseId,
        pickup: request.pickup.instructions ? { comment: request.pickup.instructions } : undefined,
        dropoff: {
          location: {
            coordinates: {
              lat: request.dropoff.address.geoLat,
              lon: request.dropoff.address.geoLng,
            },
          },
          comment: request.dropoff.instructions,
          options: {
            is_no_contact: request.leaveAtDoor,
            scheduled_time: quote.scheduledDropoffTime?.toISOString(),
          },
        },
        recipient: {
          name: request.dropoff.name,
          phone_number: request.dropoff.phoneNumber,
          email: request.dropoff.email ?? undefined,
        },
        parcels: this.toWoltParcels(request.items),
        merchant_order_reference_id: request.dispatchProviderDeliveryId,
        order_number: request.orderNumber,
        tips: this.toWoltTips(request.tip),
        handshake_delivery: { is_required: request.meetAtDoor },
      },
    );

    return {
      woltOrderReferenceId: created.wolt_order_reference_id,
      trackingUrl: created.tracking?.url,
      pickupEta: toDate(created.pickup?.eta),
      dropoffEta: toDate(created.dropoff?.eta),
    };
  }

  private async createVenuelessDelivery(
    location: LocationCredentialsType,
    request: ProviderCreateDeliveryRequest,
  ): Promise<CreatedDelivery> {
    const created = await this.client.createVenuelessDelivery(
      location.merchantConfig.woltMerchantId,
      location.merchantConfig.apiToken,
      {
        pickup: {
          location: toWoltLocation(request.pickup.address),
          comment: request.pickup.instructions,
          contact_details: {
            name: request.pickup.businessName,
            phone_number: request.pickup.phoneNumber,
          },
          display_name: request.pickup.businessName,
        },
        dropoff: {
          location: toWoltLocation(request.dropoff.address),
          comment: request.dropoff.instructions,
          contact_details: {
            name: request.dropoff.name,
            phone_number: request.dropoff.phoneNumber,
          },
        },
        contents: this.toWoltParcels(request.items),
        merchant_order_reference_id: request.dispatchProviderDeliveryId,
        order_number: request.orderNumber,
        is_no_contact: request.leaveAtDoor,
        tips: this.toWoltTips(request.tip),
        ...toWoltTiming(request),
      },
    );

    return {
      woltOrderReferenceId: created.wolt_order_reference_id,
      trackingUrl: created.tracking?.url,
      pickupEta: toDate(created.pickup?.eta),
      dropoffEta: toDate(created.dropoff?.eta),
    };
  }

  private toWoltParcels(items: ProviderCreateDeliveryRequest['items']): WoltParcel[] {
    return items.map((item) => ({
      count: item.quantity,
      description: item.name,
      identifier: item.identifier,
    }));
  }

  private toWoltTips(tip?: number) {
    return tip
      ? [
          {
            type: 'pre_delivery_courier_tip' as const,
            price: { amount: tip, currency: WOLT_CURRENCY },
          },
        ]
      : undefined;
  }

  private toResponse(delivery: DeliveryType, providerDeliveryId: string): ProviderDeliveryResponse {
    return {
      provider: 'WOLT',
      providerDeliveryId,
      status: toCoarseStatus(delivery.status),
      trackingUrl: delivery.trackingUrl,
      pickupEta: delivery.pickupEta,
      dropoffEta: delivery.dropoffEta,
    };
  }
}
