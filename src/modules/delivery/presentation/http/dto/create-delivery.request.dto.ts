import { ProviderCreateDeliveryRequestSchema } from '@bringit/contracts';
import { createZodDto } from 'nestjs-zod';

export class CreateDeliveryRequestDto extends createZodDto(ProviderCreateDeliveryRequestSchema) {}
