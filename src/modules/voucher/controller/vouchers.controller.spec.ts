import { VouchersController } from './vouchers.controller';

describe('VouchersController', () => {
  it('returns seeded vouchers', async () => {
    const service = {
      getAll: jest
        .fn()
        .mockResolvedValue([{ id: 'voucher-id', code: 'FLASHSALE20' }]),
    };
    const controller = new VouchersController(service as any);

    await expect(controller.getAll()).resolves.toMatchObject({
      data: [{ id: 'voucher-id', code: 'FLASHSALE20' }],
    });
  });
});
