import type { ProviderQuoteRequest, ProviderQuoteResponse } from '@bringit/contracts';
import { Injectable } from '@nestjs/common';

import type { LocationCredentialsType } from '../../../../infrastructure/database/prisma/select';
import {
  toDistanceKm,
  toTravelMinutes,
  toWoltLocation,
  toWoltTiming,
  WoltDriveClient,
} from '../../../../integrations/wolt';
import { toDate } from '../../../../shared/utils';
import {
  LocationResolverService,
  type VenuefulLocation,
} from '../../../configs/application/services';
import { QuoteRepository } from '../../infrastructure/repositories';

interface CreatedQuote {
  id: string;
  fee: number;
  durationMin: number;
  distanceKm: number | null;
  validUntil: Date | null;
}

@Injectable()
export class QuoteService {
  constructor(
    private readonly locationResolver: LocationResolverService,
    private readonly client: WoltDriveClient,
    private readonly quotes: QuoteRepository,
  ) {}

  async create(request: ProviderQuoteRequest): Promise<ProviderQuoteResponse> {
    const location = await this.locationResolver.resolveActiveCredentials(request.locationId);

    const quote = this.locationResolver.isVenueful(location)
      ? await this.createVenuefulQuote(location, request)
      : await this.createVenuelessQuote(location, request);

    return {
      provider: 'WOLT',
      providerQuoteId: quote.id,
      fee: quote.fee,
      durationMin: quote.durationMin,
      distanceKm: quote.distanceKm,
      expiresAt: quote.validUntil,
    };
  }

  private async createVenuefulQuote(
    location: VenuefulLocation,
    request: ProviderQuoteRequest,
  ): Promise<CreatedQuote> {
    const { dropoffAddress } = request;
    const promise = await this.client.createShipmentPromise(
      location.woltVenueId,
      location.merchantConfig.apiToken,
      {
        street:
          [dropoffAddress.street, dropoffAddress.houseNumber].filter(Boolean).join(' ') ||
          dropoffAddress.fullAddress,
        city: dropoffAddress.city,
        post_code: dropoffAddress.zipCode ?? undefined,
        lat: dropoffAddress.geoLat,
        lon: dropoffAddress.geoLng,
        ...toWoltTiming(request),
      },
    );

    const validUntil = new Date(promise.valid_until);
    const quote = await this.quotes.create({
      locationId: request.locationId,
      woltVenueId: location.woltVenueId,
      woltShipmentPromiseId: promise.id,
      fee: promise.price.amount,
      validUntil,
      scheduledDropoffTime: toDate(promise.dropoff.options.scheduled_time),
      rawResponse: promise as unknown as object,
    });

    return {
      id: quote.id,
      fee: quote.fee,
      durationMin: toTravelMinutes(promise),
      distanceKm: toDistanceKm(promise.delivery_distance_meters),
      validUntil,
    };
  }

  private async createVenuelessQuote(
    location: LocationCredentialsType,
    request: ProviderQuoteRequest,
  ): Promise<CreatedQuote> {
    const estimate = await this.client.getDeliveryFee(
      location.merchantConfig.woltMerchantId,
      location.merchantConfig.apiToken,
      {
        pickup: { location: toWoltLocation(request.pickupAddress) },
        dropoff: { location: toWoltLocation(request.dropoffAddress) },
        ...toWoltTiming(request),
      },
    );

    const quote = await this.quotes.create({
      locationId: request.locationId,
      fee: estimate.fee.amount,
      rawResponse: estimate as unknown as object,
    });

    return {
      id: quote.id,
      fee: quote.fee,
      durationMin: estimate.time_estimate_minutes,
      distanceKm: null,
      validUntil: null,
    };
  }
}
