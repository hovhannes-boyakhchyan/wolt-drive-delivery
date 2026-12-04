import { ZodValidationPipe } from '@bringit/nestjs-http';
import { Body, Controller, Get, HttpCode, HttpStatus, Param, Patch, Put } from '@nestjs/common';

import { ConfigsService } from '../../../application/services';
import {
  type LocationConfigListResponseDto,
  type LocationConfigResponseDto,
  type LocationConnectionResponseDto,
  type MerchantConfigResponseDto,
  UpdateStatusRequestDto,
  UpdateStatusRequestSchema,
  UpsertLocationRequestDto,
  UpsertLocationRequestSchema,
  UpsertMerchantRequestDto,
  UpsertMerchantRequestSchema,
} from '../dto';

@Controller('configs')
export class ConfigsController {
  constructor(private readonly configs: ConfigsService) {}

  @Get('merchants/:businessId')
  getMerchant(@Param('businessId') businessId: string): Promise<MerchantConfigResponseDto> {
    return this.configs.getMerchant(businessId);
  }

  @Put('merchants/:businessId')
  @HttpCode(HttpStatus.OK)
  upsertMerchant(
    @Param('businessId') businessId: string,
    @Body(new ZodValidationPipe({ schema: UpsertMerchantRequestSchema }))
    dto: UpsertMerchantRequestDto,
  ): Promise<MerchantConfigResponseDto> {
    return this.configs.upsertMerchant(businessId, dto);
  }

  @Patch('merchants/:businessId/status')
  @HttpCode(HttpStatus.OK)
  updateMerchantStatus(
    @Param('businessId') businessId: string,
    @Body(new ZodValidationPipe({ schema: UpdateStatusRequestSchema }))
    dto: UpdateStatusRequestDto,
  ): Promise<MerchantConfigResponseDto> {
    return this.configs.updateMerchantStatus(businessId, dto);
  }

  @Get('merchants/:businessId/locations')
  getLocationsByBusinessId(
    @Param('businessId') businessId: string,
  ): Promise<LocationConfigListResponseDto> {
    return this.configs.getLocationsByBusinessId(businessId);
  }

  @Get('locations/:locationId')
  getLocation(@Param('locationId') locationId: string): Promise<LocationConfigResponseDto> {
    return this.configs.getLocation(locationId);
  }

  @Get('locations/:locationId/connection')
  getConnection(@Param('locationId') locationId: string): Promise<LocationConnectionResponseDto> {
    return this.configs.getConnection(locationId);
  }

  @Put('locations/:locationId')
  @HttpCode(HttpStatus.OK)
  upsertLocation(
    @Param('locationId') locationId: string,
    @Body(new ZodValidationPipe({ schema: UpsertLocationRequestSchema }))
    dto: UpsertLocationRequestDto,
  ): Promise<LocationConfigResponseDto> {
    return this.configs.upsertLocation(locationId, dto);
  }

  @Patch('locations/:locationId/status')
  @HttpCode(HttpStatus.OK)
  updateLocationStatus(
    @Param('locationId') locationId: string,
    @Body(new ZodValidationPipe({ schema: UpdateStatusRequestSchema }))
    dto: UpdateStatusRequestDto,
  ): Promise<LocationConfigResponseDto> {
    return this.configs.updateLocationStatus(locationId, dto);
  }
}
