import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const UpsertLocationRequestSchema = z
  .object({
    businessId: z.uuid(),
    woltVenueId: z.string().trim().min(1).nullish(),
  })
  .strict();

export class UpsertLocationRequestDto extends createZodDto(UpsertLocationRequestSchema) {}
