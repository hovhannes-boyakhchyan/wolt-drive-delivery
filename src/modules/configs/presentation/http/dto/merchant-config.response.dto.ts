import { WoltIntegrationMode } from '@prisma/client';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const MerchantConfigResponseSchema = z.object({
  businessId: z.string(),
  woltMerchantId: z.string(),
  mode: z.enum(WoltIntegrationMode),
  isActive: z.boolean(),
});

export class MerchantConfigResponseDto extends createZodDto(MerchantConfigResponseSchema) {}
