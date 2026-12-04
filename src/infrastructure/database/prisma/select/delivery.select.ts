import type { Prisma } from '@prisma/client';

export const deliverySelectFields = {
  id: true,
  dispatchProviderDeliveryId: true,
  quoteId: true,
  locationId: true,
  orderId: true,
  woltVenueId: true,
  woltOrderReferenceId: true,
  trackingUrl: true,
  status: true,
  pickupEta: true,
  dropoffEta: true,
  deliveredAt: true,
  statusReason: true,
  createdAt: true,
  updatedAt: true,
} as const satisfies Prisma.WoltDeliverySelect;

export type DeliveryType = Prisma.WoltDeliveryGetPayload<{
  select: typeof deliverySelectFields;
}>;
