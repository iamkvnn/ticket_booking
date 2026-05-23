import { NotFoundException } from '@nestjs/common';
import { UserService } from './user.service';

describe('UserService', () => {
  const repository = {
    findOne: jest.fn(),
  };
  let service: UserService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new UserService(repository as any);
  });

  it('finds a user by email', async () => {
    const user = { id: 'user-id', email: 'customer@booking.local' };
    repository.findOne.mockResolvedValue(user);

    await expect(service.findByEmail(user.email)).resolves.toBe(user);
    expect(repository.findOne).toHaveBeenCalledWith({
      where: { email: user.email },
    });
  });

  it('throws when email does not exist', async () => {
    repository.findOne.mockResolvedValue(null);

    await expect(service.findByEmail('missing@example.com')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('finds a user by id', async () => {
    const user = { id: 'user-id' };
    repository.findOne.mockResolvedValue(user);

    await expect(service.findById(user.id)).resolves.toBe(user);
    expect(repository.findOne).toHaveBeenCalledWith({
      where: { id: user.id },
    });
  });
});
