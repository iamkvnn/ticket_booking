import { NotFoundException } from '@nestjs/common';
import { ConcertsService } from './concerts.service';

function createQueryBuilderMock(result: any) {
  return {
    where: jest.fn().mockReturnThis(),
    skip: jest.fn().mockReturnThis(),
    take: jest.fn().mockReturnThis(),
    getManyAndCount: jest.fn().mockResolvedValue(result),
  };
}

describe('ConcertsService', () => {
  const repository = {
    createQueryBuilder: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
  };
  let service: ConcertsService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new ConcertsService(repository as any);
  });

  it('lists concerts with pagination and search', async () => {
    const qb = createQueryBuilderMock([[{ id: 'concert-id' }], 1]);
    repository.createQueryBuilder.mockReturnValue(qb);

    await expect(
      service.getAll({ page: 2, limit: 5, search: 'rock' }),
    ).resolves.toEqual([[{ id: 'concert-id' }], 1]);

    expect(qb.where).toHaveBeenCalledWith(
      '(concert.name LIKE :search OR concert.id LIKE :search)',
      { search: '%rock%' },
    );
    expect(qb.skip).toHaveBeenCalledWith(5);
    expect(qb.take).toHaveBeenCalledWith(5);
  });

  it('finds a concert by id', async () => {
    const concert = { id: 'concert-id' };
    repository.findOne.mockResolvedValue(concert);

    await expect(service.findById(concert.id)).resolves.toBe(concert);
  });

  it('throws when concert is missing', async () => {
    repository.findOne.mockResolvedValue(null);

    await expect(service.findById('missing')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('creates a concert', async () => {
    const concert = { name: 'Rocking Beats Festival' };
    repository.create.mockReturnValue(concert);
    repository.save.mockResolvedValue({ id: 'concert-id', ...concert });

    await expect(service.create(concert as any)).resolves.toEqual({
      id: 'concert-id',
      ...concert,
    });
  });

  it('updates a concert', async () => {
    const concert = { id: 'concert-id', name: 'Old' };
    repository.findOne.mockResolvedValue(concert);
    repository.save.mockImplementation((value) => Promise.resolve(value));

    await expect(
      service.update('concert-id', { name: 'New' } as any),
    ).resolves.toMatchObject({ name: 'New' });
  });
});
