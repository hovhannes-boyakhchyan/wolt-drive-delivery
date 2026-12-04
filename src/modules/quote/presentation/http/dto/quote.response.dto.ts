import { ProviderQuoteResponseSchema } from '@bringit/contracts';
import { createZodDto } from 'nestjs-zod';

export class QuoteResponseDto extends createZodDto(ProviderQuoteResponseSchema) {}
