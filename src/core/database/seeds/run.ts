import { randomUUID } from 'crypto';
import { hashPassword } from 'src/common/utils';

import { UserRole } from 'src/modules/user/const/user.const';
import { UserEntity } from 'src/modules/user/entity/user.entity';
import { VoucherEntity } from 'src/modules/voucher/entities/voucher.entity';
import AppDataSource from '../data-source';
import { DiscountType } from 'src/modules/voucher/const/voucher.enum';

const seedUsers = [
  {
    email: 'admin@booking.local',
    name: 'Booking Admin',
    role: UserRole.ADMIN,
    password: 'Admin@123456',
  },
  {
    email: 'customer@booking.local',
    name: 'Demo Customer',
    role: UserRole.USER,
    password: 'Customer@123456',
  },
  {
    email: 'customer1@booking.local',
    name: 'Demo Customer 1',
    role: UserRole.USER,
    password: 'Customer@123456',
  },
];

const seedVouchers = [
  {
    code: 'FLASHSALE20',
    name: 'Flash Sale 20%',
    discountType: DiscountType.PERCENTAGE,
    discountValue: '20',
    maxDiscountAmount: '200000',
    minOrderAmount: '500000',
    usageLimit: 1000,
    usedCount: 0,
    perUserLimit: 1,
    startsAt: new Date('2026-01-01T00:00:00.000Z'),
    endsAt: new Date('2026-12-31T23:59:59.000Z'),
  },
  {
    code: 'VIP100K',
    name: 'VIP Fixed Discount',
    discountType: DiscountType.FIXED_AMOUNT,
    discountValue: '100000',
    maxDiscountAmount: '200000',
    minOrderAmount: '1000000',
    usageLimit: 500,
    usedCount: 0,
    perUserLimit: 2,
    startsAt: new Date('2026-01-01T00:00:00.000Z'),
    endsAt: new Date('2026-12-31T23:59:59.000Z'),
  },
  {
    code: 'WELCOME50K',
    name: 'Welcome Fixed Discount',
    discountType: DiscountType.FIXED_AMOUNT,
    discountValue: '50000',
    maxDiscountAmount: '100000',
    minOrderAmount: '500000',
    usageLimit: 5000,
    usedCount: 0,
    perUserLimit: 2,
    startsAt: new Date('2026-01-01T00:00:00.000Z'),
    endsAt: new Date('2026-12-31T23:59:59.000Z'),
  },
];

async function seed() {
  await AppDataSource.initialize();

  try {
    const userRepository = AppDataSource.getRepository(UserEntity);
    const voucherRepository = AppDataSource.getRepository(VoucherEntity);

    for (const user of seedUsers) {
      const existing = await userRepository.findOne({
        where: { email: user.email, role: user.role },
      });
      if (existing) {
        continue;
      }

      await userRepository.save(
        userRepository.create({
          id: randomUUID(),
          email: user.email,
          name: user.name,
          role: user.role,
          password: await hashPassword(user.password),
        }),
      );
    }

    for (const voucher of seedVouchers) {
      const existing = await voucherRepository.findOne({
        where: { code: voucher.code },
      });
      if (existing) {
        continue;
      }

      await voucherRepository.save(
        voucherRepository.create({
          id: randomUUID(),
          ...voucher,
        }),
      );
    }

    console.log('Seed completed');
    console.table(
      seedUsers.map((user) => ({
        email: user.email,
        password: user.password,
        role: user.role,
      })),
    );
  } finally {
    await AppDataSource.destroy();
  }
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
