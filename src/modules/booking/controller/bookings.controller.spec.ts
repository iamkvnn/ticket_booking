import { BookingStatus } from '../const/booking-status.enum';
import { BookingsController } from './bookings.controller';

describe('BookingsController', () => {
  const service = {
    getMyBookings: jest.fn(),
    getAll: jest.fn(),
    findOne: jest.fn(),
    reserve: jest.fn(),
    cancelBooking: jest.fn(),
    payBooking: jest.fn(),
    updateBookingStatus: jest.fn(),
  };
  let controller: BookingsController;

  beforeEach(() => {
    jest.clearAllMocks();
    controller = new BookingsController(service as any);
  });

  it('returns my bookings', async () => {
    service.getMyBookings.mockResolvedValue([[{ id: 'booking-id' }], 1]);

    await expect(
      controller.getMyBookings('user-id', { page: 1, limit: 10 }),
    ).resolves.toMatchObject({
      data: [{ id: 'booking-id' }],
      totalItems: 1,
    });
  });

  it('returns all bookings for admin', async () => {
    service.getAll.mockResolvedValue([[{ id: 'booking-id' }], 1]);

    await expect(
      controller.getAll({ page: 1, limit: 10 }),
    ).resolves.toMatchObject({
      data: [{ id: 'booking-id' }],
      totalItems: 1,
    });
  });

  it('returns one booking', async () => {
    service.findOne.mockResolvedValue({ id: 'booking-id' });

    await expect(
      controller.getOne('user-id', 'booking-id'),
    ).resolves.toMatchObject({
      data: { id: 'booking-id' },
    });
  });

  it('reserves a booking', async () => {
    service.reserve.mockResolvedValue({ id: 'booking-id' });

    await expect(
      controller.reserve('user-id', {
        idempotencyKey: 'key',
        items: [{ ticketCategoryId: 'vip-id', quantity: 1 }],
      }),
    ).resolves.toMatchObject({ data: { id: 'booking-id' } });
  });

  it('cancels a booking', async () => {
    service.cancelBooking.mockResolvedValue({
      id: 'booking-id',
      status: BookingStatus.CANCELLED,
    });

    await expect(
      controller.cancel('user-id', 'booking-id'),
    ).resolves.toMatchObject({
      data: { id: 'booking-id', status: BookingStatus.CANCELLED },
    });
  });

  it('pays a booking', async () => {
    service.payBooking.mockResolvedValue({
      id: 'booking-id',
      status: BookingStatus.PAID,
    });

    await expect(
      controller.pay('user-id', 'booking-id'),
    ).resolves.toMatchObject({
      data: { id: 'booking-id', status: BookingStatus.PAID },
    });
  });

  it('updates booking status', async () => {
    service.updateBookingStatus.mockResolvedValue({
      id: 'booking-id',
      status: BookingStatus.PAID,
    });

    await expect(
      controller.updateStatus('booking-id', { status: BookingStatus.PAID }),
    ).resolves.toMatchObject({
      data: { id: 'booking-id', status: BookingStatus.PAID },
    });
  });
});
