import { toPrismaJson } from '@bringit/kafka-contracts';
import { Injectable, Logger } from '@nestjs/common';
import { type Prisma, WoltDeliveryStatus } from '@prisma/client';

import { PrismaService } from '../../../../infrastructure/database/prisma';
import type { DeliveryType } from '../../../../infrastructure/database/prisma/select';
import { ProviderDeliveryEventsPublisher } from '../../../../infrastructure/kafka';
import type { WoltWebhookDetails, WoltWebhookPayload } from '../../../../integrations/wolt';
import { toDate } from '../../../../shared/utils';
import { mapWoltEvent, toCoarseStatus, toNextStatus } from '../../../delivery/domain';
import { DeliveryRepository } from '../../../delivery/infrastructure/repositories';
import { WebhookEventRepository } from '../../infrastructure/repositories';

function toStatusReason(details: WoltWebhookDetails): string | undefined {
  return details.purchase_rejected_reason ?? details.not_delivered_details?.reason;
}

@Injectable()
export class WebhookService {
  private readonly logger = new Logger(WebhookService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly webhookEvents: WebhookEventRepository,
    private readonly deliveries: DeliveryRepository,
    private readonly events: ProviderDeliveryEventsPublisher,
  ) {}

  async handle(payload: WoltWebhookPayload): Promise<void> {
    const details = payload.details ?? {};
    const woltOrderReferenceId = details.wolt_order_reference_id;

    const { event } = await this.webhookEvents.findOrCreate({
      eventKey: this.buildEventKey(payload),
      type: payload.type,
      woltOrderReferenceId,
      payload: toPrismaJson(payload),
    });

    if (event.processedAt) return;

    if (!woltOrderReferenceId) {
      this.logger.warn(`Wolt webhook ${payload.type} has no order reference`);
      await this.webhookEvents.markProcessed(event.id);
      return;
    }

    const mapping = mapWoltEvent(payload.type);
    if (!mapping) {
      this.logger.log(`Ignoring unmapped Wolt event ${payload.type}`);
      await this.webhookEvents.markProcessed(event.id);
      return;
    }

    const delivery = await this.findDelivery(
      woltOrderReferenceId,
      details.merchant_order_reference_id,
    );
    if (!delivery) {
      this.logger.warn(`Unknown Wolt delivery ${woltOrderReferenceId} for ${payload.type}`);
      return;
    }

    const nextStatus = toNextStatus(delivery.status, mapping.status);

    await this.prisma.$transaction(async (tx) => {
      const updated = await this.deliveries.update(
        delivery.id,
        this.buildDeliveryUpdate(details, nextStatus),
        tx,
      );

      await this.events.enqueue(tx, {
        eventType: mapping.eventType,
        eventId: event.eventKey,
        dispatchProviderDeliveryId: updated.dispatchProviderDeliveryId,
        providerDeliveryId: woltOrderReferenceId,
        locationId: updated.locationId,
        status: toCoarseStatus(updated.status),
        providerStatus: payload.type,
        courier: details.courier ? { vehicleType: details.courier.vehicle_type } : undefined,
        pickupEta: updated.pickupEta?.toISOString(),
        dropoffEta: updated.dropoffEta?.toISOString(),
        trackingUrl: updated.trackingUrl,
        statusReason: toStatusReason(details),
      });

      await this.webhookEvents.markProcessed(event.id, tx);
    });
  }

  private async findDelivery(
    woltOrderReferenceId: string,
    dispatchProviderDeliveryId?: string,
  ): Promise<DeliveryType | null> {
    const delivery = await this.deliveries.findByWoltOrderReferenceId(woltOrderReferenceId);
    if (delivery) return delivery;

    return this.linkByMerchantReference(woltOrderReferenceId, dispatchProviderDeliveryId);
  }

  private async linkByMerchantReference(
    woltOrderReferenceId: string,
    dispatchProviderDeliveryId?: string,
  ): Promise<DeliveryType | null> {
    if (!dispatchProviderDeliveryId) return null;

    const linked = await this.deliveries.updateIfNoWoltOrderReference(dispatchProviderDeliveryId, {
      woltOrderReferenceId,
      status: WoltDeliveryStatus.PENDING,
      statusReason: null,
    });
    if (linked) {
      this.logger.warn(
        `Wolt delivery ${woltOrderReferenceId} matched by merchant reference ${dispatchProviderDeliveryId}`,
      );
    }
    return this.deliveries.findByWoltOrderReferenceId(woltOrderReferenceId);
  }

  private buildDeliveryUpdate(
    details: WoltWebhookDetails,
    nextStatus: WoltDeliveryStatus | null,
  ): Prisma.WoltDeliveryUncheckedUpdateInput {
    const dropoffEta = details.dropoff?.eta?.max ?? details.dropoff?.eta?.min;

    return {
      status: nextStatus ?? undefined,
      pickupEta: toDate(details.pickup?.eta),
      dropoffEta: toDate(dropoffEta),
      deliveredAt:
        nextStatus === WoltDeliveryStatus.DELIVERED
          ? new Date(details.dropoff?.completed_at ?? Date.now())
          : undefined,
      statusReason: toStatusReason(details),
    };
  }

  private buildEventKey(payload: WoltWebhookPayload): string {
    const details = payload.details ?? {};
    return [
      payload.type,
      details.id ?? details.wolt_order_reference_id ?? 'unknown',
      payload.dispatched_at ?? '',
    ].join(':');
  }
}
