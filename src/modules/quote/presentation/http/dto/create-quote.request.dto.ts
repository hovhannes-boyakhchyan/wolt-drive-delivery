import { ProviderQuoteRequestSchema } from '@bringit/contracts';
import { createZodDto } from 'nestjs-zod';

export class CreateQuoteRequestDto extends createZodDto(ProviderQuoteRequestSchema) {}
