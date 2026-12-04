import { ServiceUnavailableException } from '@nestjs/common';
import { WoltDeliveryStatus } from '@prisma/client';

import { DeliveryService } from './delivery.service';

const request = {
  dispatchProviderDeliveryId: 'pd-1',
  providerQuoteId: 'quote-1',
  locationId: 'loc-1',
  orderId: 'order-1',
  pickup: { businessName: 'Pizza Ashdod', phoneNumber: '088661234' },
  dropoff: {
    name: 'Ron',
    phoneNumber: '0521234567',
    address: { geoLat: 31.8, geoLng: 34.65 },
  },
  items: [{ name: 'Veggie pizza', quantity: 1 }],
  leaveAtDoor: false,
  meetAtDoor: false,
};

function setup() {
  const timeout = new ServiceUnavailableException('Wolt did not answer in time');
  const deliveries = {
    findByDispatchProviderDeliveryId: jest
      .fn()
      .mockResolvedValue({ id: 'wd-1', woltOrderReferenceId: null }),
    update: jest.fn(),
    updateIfNoWoltOrderReference: jest.fn().mockResolvedValue(false),
  };
  const service = new DeliveryService(
    {} as never,
    {
      resolveActiveCredentials: jest.fn().mockResolvedValue({
        woltVenueId: 'venue-1',
        merchantConfig: { apiToken: 'token' },
      }),
      isVenueful: () => true,
    } as never,
    { createVenuefulDelivery: jest.fn().mockRejectedValue(timeout) } as never,
    {
      findById: jest.fn().mockResolvedValue({ id: 'quote-1', woltShipmentPromiseId: 'promise-1' }),
    } as never,
    deliveries as never,
    {} as never,
  );

  return { service, deliveries, timeout };
}

describe('DeliveryService.create failure', () => {
  it('marks the delivery failed only while no webhook has linked a Wolt order to it', async () => {
    const { service, deliveries, timeout } = setup();

    await expect(service.create(request as never)).rejects.toBe(timeout);

    expect(deliveries.updateIfNoWoltOrderReference).toHaveBeenCalledWith(
      'pd-1',
      expect.objectContaining({ status: WoltDeliveryStatus.FAILED }),
    );
    expect(deliveries.update).not.toHaveBeenCalled();
  });
});
