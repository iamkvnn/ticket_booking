import { ConcertsController } from './concerts.controller';

describe('ConcertsController', () => {
  const service = {
    getAll: jest.fn(),
    findById: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  };
  let controller: ConcertsController;

  beforeEach(() => {
    jest.clearAllMocks();
    controller = new ConcertsController(service as any);
  });

  it('returns paginated concerts', async () => {
    service.getAll.mockResolvedValue([[{ id: 'concert-id', name: 'Rock' }], 1]);

    await expect(
      controller.getAll({ page: 1, limit: 10 }),
    ).resolves.toMatchObject({
      data: [{ id: 'concert-id', name: 'Rock' }],
      totalItems: 1,
      currentPage: 1,
    });
  });

  it('returns one concert', async () => {
    service.findById.mockResolvedValue({ id: 'concert-id', name: 'Rock' });

    await expect(controller.get('concert-id')).resolves.toMatchObject({
      data: { id: 'concert-id', name: 'Rock' },
    });
  });

  it('creates a concert', async () => {
    service.create.mockResolvedValue({ id: 'concert-id', name: 'Rock' });

    await expect(
      controller.create({ name: 'Rock' } as any),
    ).resolves.toMatchObject({
      data: { id: 'concert-id', name: 'Rock' },
    });
  });

  it('updates a concert', async () => {
    service.update.mockResolvedValue({ id: 'concert-id', name: 'New' });

    await expect(
      controller.update('concert-id', { name: 'New' } as any),
    ).resolves.toMatchObject({
      data: { id: 'concert-id', name: 'New' },
    });
  });
});
