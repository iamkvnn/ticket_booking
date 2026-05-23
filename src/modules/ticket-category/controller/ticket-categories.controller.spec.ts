import { TicketCategoriesController } from './ticket-categories.controller';

describe('TicketCategoriesController', () => {
  const service = {
    getAllByConcert: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  };
  let controller: TicketCategoriesController;

  beforeEach(() => {
    jest.clearAllMocks();
    controller = new TicketCategoriesController(service as any);
  });

  it('returns categories by concert', async () => {
    service.getAllByConcert.mockResolvedValue([{ id: 'vip-id', name: 'VIP' }]);

    await expect(controller.getAll('concert-id')).resolves.toMatchObject({
      data: [{ id: 'vip-id', name: 'VIP' }],
    });
  });

  it('creates a category', async () => {
    service.create.mockResolvedValue({ id: 'vip-id', name: 'VIP' });

    await expect(
      controller.create('concert-id', {
        name: 'VIP',
        price: 1200000,
        totalQuantity: 100,
      }),
    ).resolves.toMatchObject({
      data: { id: 'vip-id', name: 'VIP' },
    });
  });

  it('updates a category', async () => {
    service.update.mockResolvedValue({ id: 'vip-id', name: 'VIP Plus' });

    await expect(
      controller.update('vip-id', { name: 'VIP Plus' }),
    ).resolves.toMatchObject({
      data: { id: 'vip-id', name: 'VIP Plus' },
    });
  });
});
