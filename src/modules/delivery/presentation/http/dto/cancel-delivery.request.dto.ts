import { ProviderCancelDeliveryRequestSchema } from '@bringit/contracts';
import { createZodDto } from 'nestjs-zod';

export class CancelDeliveryRequestDto extends createZodDto(ProviderCancelDeliveryRequestSchema) {}
