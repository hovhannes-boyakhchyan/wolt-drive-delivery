import type { Prisma } from '@prisma/client';

export const merchantConfigSelectFields = {
  id: true,
  businessId: true,
  woltMerchantId: true,
  mode: true,
  isActive: true,
} as const satisfies Prisma.WoltMerchantConfigSelect;

export const merchantCredentialsSelectFields = {
  ...merchantConfigSelectFields,
  apiToken: true,
} as const satisfies Prisma.WoltMerchantConfigSelect;

export type MerchantConfigType = Prisma.WoltMerchantConfigGetPayload<{
  select: typeof merchantConfigSelectFields;
}>;

export type MerchantCredentialsType = Prisma.WoltMerchantConfigGetPayload<{
  select: typeof merchantCredentialsSelectFields;
}>;
