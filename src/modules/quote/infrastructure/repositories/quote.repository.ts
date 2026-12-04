import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';

import { PrismaService } from '../../../../infrastructure/database/prisma';
import {
  quoteSelectFields,
  type QuoteType,
} from '../../../../infrastructure/database/prisma/select';

@Injectable()
export class QuoteRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(data: Prisma.WoltQuoteUncheckedCreateInput): Promise<QuoteType> {
    return this.prisma.woltQuote.create({ data, select: quoteSelectFields });
  }

  findById(id: string): Promise<QuoteType | null> {
    return this.prisma.woltQuote.findUnique({ where: { id }, select: quoteSelectFields });
  }
}
