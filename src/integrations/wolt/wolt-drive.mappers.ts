import type { Address, ProviderQuoteRequest } from '@bringit/contracts';

import { minutesBetween, minutesUntil } from '../../shared/utils';
import { WOLT_MAX_PREPARATION_MINUTES, WOLT_SCHEDULED_MIN_LEAD_MINUTES } from './wolt.constants';
import type {
  WoltLocation,
  WoltShipmentPromiseRequest,
  WoltShipmentPromiseResponse,
} from './wolt-drive.types';

type DeliveryWindow = Pick<ProviderQuoteRequest, 'pickupStartTime' | 'dropoffStartTime'>;
type WoltTiming = Pick<
  WoltShipmentPromiseRequest,
  'min_preparation_time_minutes' | 'scheduled_dropoff_time'
>;

export const toWoltLocation = (address: Address): WoltLocation => ({
  formatted_address: address.fullAddress,
  coordinates: { lat: address.geoLat, lon: address.geoLng },
});

const toPreparationMinutes = (pickupStartTime?: Date | null): number | undefined => {
  if (!pickupStartTime) return undefined;

  const minutes = minutesUntil(pickupStartTime);
  return minutes <= WOLT_MAX_PREPARATION_MINUTES ? Math.max(0, minutes) : undefined;
};

const toScheduledDropoffTime = (dropoffStartTime?: Date | null): string | undefined =>
  dropoffStartTime && minutesUntil(dropoffStartTime) >= WOLT_SCHEDULED_MIN_LEAD_MINUTES
    ? dropoffStartTime.toISOString()
    : undefined;

export const toWoltTiming = ({
  pickupStartTime,
  dropoffStartTime,
}: DeliveryWindow): WoltTiming => ({
  min_preparation_time_minutes: toPreparationMinutes(pickupStartTime),
  scheduled_dropoff_time: toScheduledDropoffTime(dropoffStartTime),
});

export const toTravelMinutes = ({
  created_at,
  pickup,
  dropoff,
}: WoltShipmentPromiseResponse): number => {
  const dropoffMinutes = dropoff.options.scheduled_time
    ? minutesBetween(new Date(created_at), new Date(dropoff.options.scheduled_time))
    : (dropoff.eta_minutes ?? pickup.eta_minutes);
  return Math.max(0, dropoffMinutes - pickup.eta_minutes);
};

export const toDistanceKm = (meters?: number | null): number | null =>
  meters == null ? null : Math.round(meters) / 1000;
