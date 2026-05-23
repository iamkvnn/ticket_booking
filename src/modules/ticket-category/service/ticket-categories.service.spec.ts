import { BadRequestException, NotFoundException } from '@nestjs/common';
import { TicketCategoriesService } from './ticket-categories.service';

describe('TicketCategoriesService', () => {
  const repository = {
    find: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
  };
  let service: TicketCategoriesService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new TicketCategoriesService(repository as any);
  });

  it('lists categories by concert', async () => {
    const categories = [{ id: 'vip-id' }];
    repository.find.mockResolvedValue(categories);

    await expect(service.getAllByConcert('concert-id')).resolves.toBe(
      categories,
    );
    expect(repository.find).toHaveBeenCalledWith({
      where: { concertId: 'concert-id' },
    });
  });

  it('calculates available quantity per category', async () => {
    repository.find.mockResolvedValue([
      {
        id: 'vip-id',
        name: 'VIP',
        totalQuantity: 100,
        reservedQuantity: 15,
        soldQuantity: 25,
        isActive: true,
      },
    ]);

    await expect(service.availability('concert-id')).resolves.toEqual([
      {
        id: 'vip-id',
        name: 'VIP',
        totalQuantity: 100,
        reservedQuantity: 15,
        soldQuantity: 25,
        availableQuantity: 60,
        isActive: true,
      },
    ]);
  });

  it('creates a category with zero counters', async () => {
    const created = { id: 'vip-id' };
    repository.create.mockReturnValue(created);
    repository.save.mockResolvedValue(created);

    await expect(
      service.create('concert-id', {
        name: 'VIP',
        price: 1200000,
        totalQuantity: 100,
      }),
    ).resolves.toBe(created);

    expect(repository.create).toHaveBeenCalledWith({
      concertId: 'concert-id',
      name: 'VIP',
      price: 1200000,
      totalQuantity: 100,
      reservedQuantity: 0,
      soldQuantity: 0,
      isActive: true,
    });
  });

  it('throws when updating a missing category', async () => {
    repository.findOne.mockResolvedValue(null);

    await expect(service.update('missing', {})).rejects.toThrow(
      NotFoundException,
    );
  });

  it('prevents reducing total below committed tickets', async () => {
    repository.findOne.mockResolvedValue({
      id: 'vip-id',
      totalQuantity: 100,
      reservedQuantity: 20,
      soldQuantity: 30,
    });

    await expect(
      service.update('vip-id', { totalQuantity: 49 }),
    ).rejects.toThrow(BadRequestException);
  });

  it('updates a category', async () => {
    const category = {
      id: 'vip-id',
      totalQuantity: 100,
      reservedQuantity: 20,
      soldQuantity: 30,
      name: 'VIP',
    };
    repository.findOne.mockResolvedValue(category);
    repository.save.mockImplementation((value) => Promise.resolve(value));

    await expect(
      service.update('vip-id', { name: 'VIP Plus' }),
    ).resolves.toMatchObject({ name: 'VIP Plus' });
  });
});
