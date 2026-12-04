import type {
  ProviderDeliveryEventStatus,
  ProviderDeliveryEventType,
} from '@bringit/kafka-contracts';
import { WoltDeliveryStatus } from '@prisma/client';

export interface WoltEventMapping {
  status: WoltDeliveryStatus | null;
  eventType: ProviderDeliveryEventType;
}

const WOLT_EVENT_MAP: Record<string, WoltEventMapping> = {
  'order.received': {
    status: WoltDeliveryStatus.ACCEPTED,
    eventType: 'provider-delivery.received',
  },
  'order.rejected': {
    status: WoltDeliveryStatus.REJECTED,
    eventType: 'provider-delivery.rejected',
  },
  'order.pickup_eta_updated': {
    status: null,
    eventType: 'provider-delivery.eta_updated',
  },
  'order.dropoff_eta_updated': {
    status: null,
    eventType: 'provider-delivery.eta_updated',
  },
  'order.pickup_started': {
    status: WoltDeliveryStatus.PICKUP_STARTED,
    eventType: 'provider-delivery.pickup_started',
  },
  'order.pickup_arrival': {
    status: null,
    eventType: 'provider-delivery.courier_updated',
  },
  'order.picked_up': {
    status: WoltDeliveryStatus.PICKED_UP,
    eventType: 'provider-delivery.picked_up',
  },
  'order.dropoff_started': {
    status: WoltDeliveryStatus.DROPOFF_STARTED,
    eventType: 'provider-delivery.dropoff_started',
  },
  'order.dropoff_arrival': {
    status: WoltDeliveryStatus.DROPOFF_STARTED,
    eventType: 'provider-delivery.dropoff_started',
  },
  'order.dropoff_completed': {
    status: WoltDeliveryStatus.DELIVERED,
    eventType: 'provider-delivery.delivered',
  },
  'order.delivered': {
    status: WoltDeliveryStatus.DELIVERED,
    eventType: 'provider-delivery.delivered',
  },
  'order.not_delivered': {
    status: WoltDeliveryStatus.FAILED,
    eventType: 'provider-delivery.failed',
  },
  'order.customer_no_show': {
    status: WoltDeliveryStatus.FAILED,
    eventType: 'provider-delivery.failed',
  },
  'order.location_updated': {
    status: null,
    eventType: 'provider-delivery.courier_updated',
  },
};

export function mapWoltEvent(woltEventType: string): WoltEventMapping | undefined {
  return WOLT_EVENT_MAP[woltEventType];
}

const TERMINAL_STATUSES: ReadonlySet<WoltDeliveryStatus> = new Set([
  WoltDeliveryStatus.DELIVERED,
  WoltDeliveryStatus.REJECTED,
  WoltDeliveryStatus.CANCELED,
  WoltDeliveryStatus.FAILED,
]);

const STATUS_RANK: Record<WoltDeliveryStatus, number> = {
  [WoltDeliveryStatus.PENDING]: 0,
  [WoltDeliveryStatus.ACCEPTED]: 1,
  [WoltDeliveryStatus.PICKUP_STARTED]: 2,
  [WoltDeliveryStatus.PICKED_UP]: 3,
  [WoltDeliveryStatus.DROPOFF_STARTED]: 4,
  [WoltDeliveryStatus.DELIVERED]: 5,
  [WoltDeliveryStatus.REJECTED]: 5,
  [WoltDeliveryStatus.CANCELED]: 5,
  [WoltDeliveryStatus.FAILED]: 5,
};

export function isTerminalStatus(status: WoltDeliveryStatus): boolean {
  return TERMINAL_STATUSES.has(status);
}

function isStatusProgression(from: WoltDeliveryStatus, to: WoltDeliveryStatus): boolean {
  if (isTerminalStatus(from)) return false;
  return STATUS_RANK[to] > STATUS_RANK[from];
}

export function toNextStatus(
  current: WoltDeliveryStatus,
  candidate: WoltDeliveryStatus | null,
): WoltDeliveryStatus | null {
  if (!candidate) return null;
  return isStatusProgression(current, candidate) ? candidate : null;
}

const COARSE_STATUS: Record<WoltDeliveryStatus, ProviderDeliveryEventStatus> = {
  [WoltDeliveryStatus.PENDING]: 'PENDING',
  [WoltDeliveryStatus.ACCEPTED]: 'ACCEPTED',
  [WoltDeliveryStatus.PICKUP_STARTED]: 'ACCEPTED',
  [WoltDeliveryStatus.PICKED_UP]: 'ACCEPTED',
  [WoltDeliveryStatus.DROPOFF_STARTED]: 'ACCEPTED',
  [WoltDeliveryStatus.DELIVERED]: 'COMPLETED',
  [WoltDeliveryStatus.REJECTED]: 'REJECTED',
  [WoltDeliveryStatus.CANCELED]: 'CANCELED',
  [WoltDeliveryStatus.FAILED]: 'FAILED',
};

export function toCoarseStatus(status: WoltDeliveryStatus): ProviderDeliveryEventStatus {
  return COARSE_STATUS[status];
}
