import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const LocationConfigResponseSchema = z.object({
  businessId: z.string(),
  locationId: z.string(),
  woltVenueId: z.string().nullable(),
  isActive: z.boolean(),
});

export class LocationConfigResponseDto extends createZodDto(LocationConfigResponseSchema) {}
