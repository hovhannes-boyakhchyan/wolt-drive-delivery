import { ProviderDeliveryResponseSchema } from '@bringit/contracts';
import { createZodDto } from 'nestjs-zod';

export class DeliveryResponseDto extends createZodDto(ProviderDeliveryResponseSchema) {}
