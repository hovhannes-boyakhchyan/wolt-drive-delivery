import type { Prisma } from '@prisma/client';

import {
  merchantConfigSelectFields,
  merchantCredentialsSelectFields,
} from './merchant-config.select';

const locationConfigFields = {
  id: true,
  locationId: true,
  woltVenueId: true,
  merchantConfigId: true,
  isActive: true,
} as const satisfies Prisma.WoltLocationConfigSelect;

export const locationConfigSelectFields = {
  ...locationConfigFields,
  merchantConfig: { select: merchantConfigSelectFields },
} as const satisfies Prisma.WoltLocationConfigSelect;

export const locationCredentialsSelectFields = {
  ...locationConfigFields,
  merchantConfig: { select: merchantCredentialsSelectFields },
} as const satisfies Prisma.WoltLocationConfigSelect;

export type LocationConfigType = Prisma.WoltLocationConfigGetPayload<{
  select: typeof locationConfigSelectFields;
}>;

export type LocationCredentialsType = Prisma.WoltLocationConfigGetPayload<{
  select: typeof locationCredentialsSelectFields;
}>;
