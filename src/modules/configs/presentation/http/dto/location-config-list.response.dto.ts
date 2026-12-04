import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

import { LocationConfigResponseSchema } from './location-config.response.dto';

export const LocationConfigListResponseSchema = z.array(LocationConfigResponseSchema);

export class LocationConfigListResponseDto extends createZodDto(LocationConfigListResponseSchema) {}
