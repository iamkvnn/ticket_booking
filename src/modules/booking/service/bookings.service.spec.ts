import { BadRequestException, NotFoundException } from '@nestjs/common';
import { BookingStatus } from '../const/booking-status.enum';
import { BookingsService } from './bookings.service';

function updateBuilder(affected = 1) {
  return {
    update: jest.fn().mockReturnThis(),
    set: jest.fn().mockReturnThis(),
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    setParameter: jest.fn().mockReturnThis(),
    execute: jest.fn().mockResolvedValue({ affected }),
  };
}

describe('BookingsService', () => {
  const bookingRepository = {
    createQueryBuilder: jest.fn(),
    findOne: jest.fn(),
    find: jest.fn(),
  };
  const dataSource = {
    transaction: jest.fn(),
  };
  const userService = {
    findById: jest.fn(),
  };
  let service: BookingsService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new BookingsService(
      bookingRepository as any,
      dataSource as any,
      userService as any,
    );
  });

  it('finds a booking for its owner', async () => {
    const booking = { id: 'booking-id', userId: 'user-id' };
    bookingRepository.findOne.mockResolvedValue(booking);
    userService.findById.mockResolvedValue({ id: 'user-id', role: 'user' });

    await expect(service.findOne('user-id', 'booking-id')).resolves.toBe(
      booking,
    );
  });

  it('allows admin to find any booking', async () => {
    const booking = { id: 'booking-id', userId: 'owner-id' };
    bookingRepository.findOne.mockResolvedValue(booking);
    userService.findById.mockResolvedValue({ id: 'admin-id', role: 'admin' });

    await expect(service.findOne('admin-id', 'booking-id')).resolves.toBe(
      booking,
    );
  });

  it('throws when user cannot access booking', async () => {
    bookingRepository.findOne.mockResolvedValue({
      id: 'booking-id',
      userId: 'owner-id',
    });
    userService.findById.mockResolvedValue({ id: 'user-id', role: 'user' });

    await expect(service.findOne('user-id', 'booking-id')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('returns existing booking for duplicate idempotency key', async () => {
    const existing = { id: 'booking-id' };
    bookingRepository.findOne.mockResolvedValue(existing);

    await expect(
      service.reserve('user-id', {
        idempotencyKey: 'retry-key',
        items: [{ ticketCategoryId: 'vip-id', quantity: 1 }],
      }),
    ).resolves.toBe(existing);
    expect(dataSource.transaction).not.toHaveBeenCalled();
  });

  it('reserves tickets using atomic updates', async () => {
    bookingRepository.findOne.mockResolvedValue(null);
    const inventoryUpdate = updateBuilder(1);
    const manager = {
      find: jest.fn().mockResolvedValue([
        {
          id: 'vip-id',
          name: 'VIP',
          price: '1200000',
          isActive: true,
        },
      ]),
      createQueryBuilder: jest.fn().mockReturnValue(inventoryUpdate),
      create: jest.fn((_entity, value) => value),
      save: jest.fn((value) => Promise.resolve({ id: 'booking-id', ...value })),
    };
    dataSource.transaction.mockImplementation((handler) => handler(manager));

    const booking = await service.reserve('user-id', {
      idempotencyKey: 'new-key',
      items: [{ ticketCategoryId: 'vip-id', quantity: 2 }],
    });

    expect(booking).toMatchObject({
      id: 'booking-id',
      subtotalAmount: '2400000',
      discountAmount: '0',
      totalAmount: '2400000',
      status: BookingStatus.WAITING_PAYMENT,
    });
    expect(inventoryUpdate.andWhere).toHaveBeenCalledWith(
      'totalQuantity - reservedQuantity - soldQuantity >= :quantity',
    );
  });

  it('rejects reserve when atomic inventory update affects no rows', async () => {
    bookingRepository.findOne.mockResolvedValue(null);
    const inventoryUpdate = updateBuilder(0);
    const manager = {
      find: jest.fn().mockResolvedValue([
        {
          id: 'vip-id',
          name: 'VIP',
          price: '1200000',
        },
      ]),
      createQueryBuilder: jest.fn().mockReturnValue(inventoryUpdate),
    };
    dataSource.transaction.mockImplementation((handler) => handler(manager));

    await expect(
      service.reserve('user-id', {
        idempotencyKey: 'new-key',
        items: [{ ticketCategoryId: 'vip-id', quantity: 2 }],
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('cancels a booking and releases reserved tickets and voucher usage', async () => {
    const booking = {
      id: 'booking-id',
      userId: 'user-id',
      status: BookingStatus.WAITING_PAYMENT,
      voucherId: 'voucher-id',
      expiresAt: new Date(Date.now() + 60_000),
      items: [{ ticketCategoryId: 'vip-id', quantity: 2 }],
    };
    const statusUpdate = updateBuilder(1);
    const releaseTickets = updateBuilder(1);
    const releaseVoucher = updateBuilder(1);
    const releaseRedemption = updateBuilder(1);
    const manager = {
      findOne: jest.fn().mockResolvedValue(booking),
      findOneOrFail: jest
        .fn()
        .mockResolvedValue({ ...booking, status: BookingStatus.CANCELLED }),
      createQueryBuilder: jest
        .fn()
        .mockReturnValueOnce(statusUpdate)
        .mockReturnValueOnce(releaseTickets)
        .mockReturnValueOnce(releaseVoucher)
        .mockReturnValueOnce(releaseRedemption),
    };
    dataSource.transaction.mockImplementation((handler) => handler(manager));

    await expect(
      service.updateBookingStatus('booking-id', BookingStatus.CANCELLED),
    ).resolves.toMatchObject({ status: BookingStatus.CANCELLED });
    expect(releaseTickets.set).toHaveBeenCalledWith({
      reservedQuantity: expect.any(Function),
    });
    expect(releaseVoucher.set).toHaveBeenCalledWith({
      usedCount: expect.any(Function),
    });
  });

  it('rejects paying an expired booking', async () => {
    const manager = {
      findOne: jest.fn().mockResolvedValue({
        id: 'booking-id',
        status: BookingStatus.WAITING_PAYMENT,
        expiresAt: new Date(Date.now() - 60_000),
        items: [],
      }),
    };
    dataSource.transaction.mockImplementation((handler) => handler(manager));

    await expect(
      service.updateBookingStatus('booking-id', BookingStatus.PAID),
    ).rejects.toThrow(BadRequestException);
  });

  it('marks tickets sold when payment succeeds', async () => {
    const booking = {
      id: 'booking-id',
      status: BookingStatus.WAITING_PAYMENT,
      expiresAt: new Date(Date.now() + 60_000),
      items: [{ ticketCategoryId: 'vip-id', quantity: 2 }],
    };
    const statusUpdate = updateBuilder(1);
    const markSold = updateBuilder(1);
    const manager = {
      findOne: jest.fn().mockResolvedValue(booking),
      findOneOrFail: jest
        .fn()
        .mockResolvedValue({ ...booking, status: BookingStatus.PAID }),
      createQueryBuilder: jest
        .fn()
        .mockReturnValueOnce(statusUpdate)
        .mockReturnValueOnce(markSold),
    };
    dataSource.transaction.mockImplementation((handler) => handler(manager));

    await expect(
      service.updateBookingStatus('booking-id', BookingStatus.PAID),
    ).resolves.toMatchObject({ status: BookingStatus.PAID });
    expect(markSold.set).toHaveBeenCalledWith({
      reservedQuantity: expect.any(Function),
      soldQuantity: expect.any(Function),
    });
  });
});
