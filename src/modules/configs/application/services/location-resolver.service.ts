import { DISPATCH_ERRORS } from '@bringit/contracts';
import { Injectable, NotFoundException } from '@nestjs/common';
import { WoltIntegrationMode } from '@prisma/client';

import type { LocationCredentialsType } from '../../../../infrastructure/database/prisma/select';
import { resolveLocationConnection } from '../../domain';
import { LocationConfigRepository } from '../../infrastructure/repositories';

export type VenuefulLocation = LocationCredentialsType & { woltVenueId: string };

@Injectable()
export class LocationResolverService {
  constructor(private readonly locations: LocationConfigRepository) {}

  async resolveActiveCredentials(locationId: string): Promise<LocationCredentialsType> {
    const location = await this.locations.findWithCredentialsByLocationId(locationId);

    if (!location || !resolveLocationConnection(location).connected) {
      throw new NotFoundException(DISPATCH_ERRORS.PROVIDER_LOCATION_NOT_CONFIGURED);
    }

    return location;
  }

  isVenueful(location: LocationCredentialsType): location is VenuefulLocation {
    return location.merchantConfig.mode === WoltIntegrationMode.VENUEFUL;
  }
}
