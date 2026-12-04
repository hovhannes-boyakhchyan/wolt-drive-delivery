import { WoltDeliveryStatus } from '@prisma/client';

import { mapWoltEvent } from './status.mapper';

describe('mapWoltEvent', () => {
  it('treats an order the courier picked up but did not deliver as failed', () => {
    expect(mapWoltEvent('order.not_delivered')).toEqual({
      status: WoltDeliveryStatus.FAILED,
      eventType: 'provider-delivery.failed',
    });
  });
});
