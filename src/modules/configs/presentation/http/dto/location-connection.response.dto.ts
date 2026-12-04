import { ProviderConnectionSchema } from '@bringit/contracts';
import { createZodDto } from 'nestjs-zod';

export class LocationConnectionResponseDto extends createZodDto(ProviderConnectionSchema) {}
