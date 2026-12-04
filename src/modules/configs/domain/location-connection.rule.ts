import { WoltIntegrationMode } from '@prisma/client';

export const LOCATION_CONNECTION_REASONS = [
  'not_configured',
  'location_disabled',
  'merchant_disabled',
  'venue_not_set',
] as const;

export type LocationConnectionReason = (typeof LOCATION_CONNECTION_REASONS)[number];

export type LocationConnection =
  { connected: true } | { connected: false; reason: LocationConnectionReason };

interface ConnectionLocation {
  isActive: boolean;
  woltVenueId: string | null;
  merchantConfig: {
    isActive: boolean;
    mode: WoltIntegrationMode;
  };
}

export function resolveLocationConnection(location: ConnectionLocation | null): LocationConnection {
  if (!location) {
    return { connected: false, reason: 'not_configured' };
  }
  if (!location.isActive) {
    return { connected: false, reason: 'location_disabled' };
  }
  if (!location.merchantConfig.isActive) {
    return { connected: false, reason: 'merchant_disabled' };
  }
  if (location.merchantConfig.mode === WoltIntegrationMode.VENUEFUL && !location.woltVenueId) {
    return { connected: false, reason: 'venue_not_set' };
  }

  return { connected: true };
}
