import { WoltIntegrationMode } from '@prisma/client';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const UpsertMerchantRequestSchema = z
  .object({
    woltMerchantId: z.string().trim().min(1),
    apiToken: z.string().trim().min(1),
    mode: z.enum(WoltIntegrationMode).default(WoltIntegrationMode.VENUEFUL),
  })
  .strict();

export class UpsertMerchantRequestDto extends createZodDto(UpsertMerchantRequestSchema) {}
