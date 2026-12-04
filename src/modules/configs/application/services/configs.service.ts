import { DISPATCH_ERRORS, type ProviderConnection } from '@bringit/contracts';
import { Injectable, NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import { WoltIntegrationMode } from '@prisma/client';

import type {
  LocationConfigType,
  MerchantConfigType,
} from '../../../../infrastructure/database/prisma/select';
import { WoltWebhookRegistrar } from '../../../../integrations/wolt';
import { WOLT_ERRORS } from '../../../../shared/constants';
import { resolveLocationConnection } from '../../domain';
import {
  LocationConfigRepository,
  MerchantConfigRepository,
} from '../../infrastructure/repositories';
import type {
  LocationConfigListResponseDto,
  LocationConfigResponseDto,
  MerchantConfigResponseDto,
  UpdateStatusRequestDto,
  UpsertLocationRequestDto,
  UpsertMerchantRequestDto,
} from '../../presentation/http/dto';

@Injectable()
export class ConfigsService {
  constructor(
    private readonly merchants: MerchantConfigRepository,
    private readonly locations: LocationConfigRepository,
    private readonly webhookRegistrar: WoltWebhookRegistrar,
  ) {}

  async getMerchant(businessId: string): Promise<MerchantConfigResponseDto> {
    const merchant = await this.merchants.findByBusinessId(businessId);

    if (!merchant) {
      throw new NotFoundException(WOLT_ERRORS.MERCHANT_NOT_FOUND);
    }

    return this.toMerchantResponse(merchant);
  }

  async upsertMerchant(
    businessId: string,
    request: UpsertMerchantRequestDto,
  ): Promise<MerchantConfigResponseDto> {
    await this.webhookRegistrar.ensureRegistered(request.woltMerchantId, request.apiToken);

    const merchant = await this.merchants.upsertByBusinessId(
      businessId,
      request.woltMerchantId,
      request.apiToken,
      request.mode,
    );
    return this.toMerchantResponse(merchant);
  }

  async updateMerchantStatus(
    businessId: string,
    request: UpdateStatusRequestDto,
  ): Promise<MerchantConfigResponseDto> {
    const merchant = await this.merchants.setActiveByBusinessId(businessId, request.isActive);
    return this.toMerchantResponse(merchant);
  }

  async getLocationsByBusinessId(businessId: string): Promise<LocationConfigListResponseDto> {
    const locations = await this.locations.findAllByBusinessId(businessId);
    return locations.map((location) => this.toLocationResponse(location));
  }

  async getLocation(locationId: string): Promise<LocationConfigResponseDto> {
    const location = await this.locations.findByLocationId(locationId);

    if (!location) {
      throw new NotFoundException(DISPATCH_ERRORS.PROVIDER_LOCATION_NOT_CONFIGURED);
    }

    return this.toLocationResponse(location);
  }

  async getConnection(locationId: string): Promise<ProviderConnection> {
    const location = await this.locations.findByLocationId(locationId);
    return resolveLocationConnection(location);
  }

  async upsertLocation(
    locationId: string,
    request: UpsertLocationRequestDto,
  ): Promise<LocationConfigResponseDto> {
    const merchant = await this.merchants.findByBusinessId(request.businessId);

    if (!merchant) {
      throw new NotFoundException(WOLT_ERRORS.MERCHANT_NOT_FOUND);
    }
    if (merchant.mode === WoltIntegrationMode.VENUEFUL && !request.woltVenueId) {
      throw new UnprocessableEntityException(WOLT_ERRORS.VENUE_REQUIRED);
    }

    const location = await this.locations.upsertByLocationId(
      locationId,
      merchant.id,
      request.woltVenueId ?? null,
    );
    return this.toLocationResponse(location);
  }

  async updateLocationStatus(
    locationId: string,
    request: UpdateStatusRequestDto,
  ): Promise<LocationConfigResponseDto> {
    const location = await this.locations.setActiveByLocationId(locationId, request.isActive);
    return this.toLocationResponse(location);
  }

  private toMerchantResponse(merchant: MerchantConfigType): MerchantConfigResponseDto {
    return {
      businessId: merchant.businessId,
      woltMerchantId: merchant.woltMerchantId,
      mode: merchant.mode,
      isActive: merchant.isActive,
    };
  }

  private toLocationResponse(location: LocationConfigType): LocationConfigResponseDto {
    return {
      businessId: location.merchantConfig.businessId,
      locationId: location.locationId,
      woltVenueId: location.woltVenueId,
      isActive: location.isActive,
    };
  }
}
