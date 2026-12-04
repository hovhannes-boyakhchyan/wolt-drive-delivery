import { Injectable } from '@nestjs/common';

import { PrismaService } from '../../../../infrastructure/database/prisma';
import {
  locationConfigSelectFields,
  type LocationConfigType,
  locationCredentialsSelectFields,
  type LocationCredentialsType,
} from '../../../../infrastructure/database/prisma/select';

@Injectable()
export class LocationConfigRepository {
  constructor(private readonly prisma: PrismaService) {}

  findAllByBusinessId(businessId: string): Promise<LocationConfigType[]> {
    return this.prisma.woltLocationConfig.findMany({
      where: { merchantConfig: { businessId } },
      orderBy: { createdAt: 'asc' },
      select: locationConfigSelectFields,
    });
  }

  findByLocationId(locationId: string): Promise<LocationConfigType | null> {
    return this.prisma.woltLocationConfig.findUnique({
      where: { locationId },
      select: locationConfigSelectFields,
    });
  }

  findWithCredentialsByLocationId(locationId: string): Promise<LocationCredentialsType | null> {
    return this.prisma.woltLocationConfig.findUnique({
      where: { locationId },
      select: locationCredentialsSelectFields,
    });
  }

  upsertByLocationId(
    locationId: string,
    merchantConfigId: string,
    woltVenueId: string | null,
  ): Promise<LocationConfigType> {
    return this.prisma.woltLocationConfig.upsert({
      where: { locationId },
      create: { locationId, merchantConfigId, woltVenueId },
      update: { merchantConfigId, woltVenueId },
      select: locationConfigSelectFields,
    });
  }

  setActiveByLocationId(locationId: string, isActive: boolean): Promise<LocationConfigType> {
    return this.prisma.woltLocationConfig.update({
      where: { locationId },
      data: { isActive },
      select: locationConfigSelectFields,
    });
  }
}
