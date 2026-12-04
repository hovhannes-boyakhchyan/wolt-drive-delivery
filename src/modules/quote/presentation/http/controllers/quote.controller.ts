import { ProviderQuoteRequestSchema } from '@bringit/contracts';
import { ZodValidationPipe } from '@bringit/nestjs-http';
import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';

import { QuoteService } from '../../../application/services';
import { CreateQuoteRequestDto, QuoteResponseDto } from '../dto';

@Controller('quotes')
export class QuoteController {
  constructor(private readonly quotes: QuoteService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  create(
    @Body(new ZodValidationPipe({ schema: ProviderQuoteRequestSchema }))
    dto: CreateQuoteRequestDto,
  ): Promise<QuoteResponseDto> {
    return this.quotes.create(dto);
  }
}
