import {
  ProviderCancelDeliveryRequestSchema,
  ProviderCreateDeliveryRequestSchema,
} from '@bringit/contracts';
import { ZodValidationPipe } from '@bringit/nestjs-http';
import { Body, Controller, HttpCode, HttpStatus, Param, Post } from '@nestjs/common';

import { DeliveryService } from '../../../application/services';
import { CancelDeliveryRequestDto, CreateDeliveryRequestDto, DeliveryResponseDto } from '../dto';

@Controller('deliveries')
export class DeliveryController {
  constructor(private readonly deliveries: DeliveryService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  create(
    @Body(new ZodValidationPipe({ schema: ProviderCreateDeliveryRequestSchema }))
    dto: CreateDeliveryRequestDto,
  ): Promise<DeliveryResponseDto> {
    return this.deliveries.create(dto);
  }

  @Post(':providerDeliveryId/cancel')
  @HttpCode(HttpStatus.OK)
  cancel(
    @Param('providerDeliveryId') providerDeliveryId: string,
    @Body(new ZodValidationPipe({ schema: ProviderCancelDeliveryRequestSchema }))
    dto: CancelDeliveryRequestDto,
  ): Promise<DeliveryResponseDto> {
    return this.deliveries.cancel(providerDeliveryId, dto.reason);
  }
}
