import type { Prisma } from '@prisma/client';

export const quoteSelectFields = {
  id: true,
  locationId: true,
  woltVenueId: true,
  woltShipmentPromiseId: true,
  fee: true,
  validUntil: true,
  scheduledDropoffTime: true,
  createdAt: true,
} as const satisfies Prisma.WoltQuoteSelect;

export type QuoteType = Prisma.WoltQuoteGetPayload<{
  select: typeof quoteSelectFields;
}>;
