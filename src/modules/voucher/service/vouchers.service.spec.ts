import { VouchersService } from './vouchers.service';

describe('VouchersService', () => {
  it('returns seeded vouchers ordered by newest first', async () => {
    const vouchers = [{ code: 'FLASHSALE20' }];
    const repository = {
      find: jest.fn().mockResolvedValue(vouchers),
    };
    const service = new VouchersService(repository as any);

    await expect(service.getAll()).resolves.toBe(vouchers);
    expect(repository.find).toHaveBeenCalledWith({
      order: { createdAt: 'DESC' },
    });
  });
});
