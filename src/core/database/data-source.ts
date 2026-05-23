import { DataSource } from 'typeorm';
import { BookingItemEntity } from 'src/modules/booking/entities/booking-item.entity';
import { BookingEntity } from 'src/modules/booking/entities/booking.entity';
import { ConcertEntity } from 'src/modules/concert/entities/concert.entity';
import { TicketCategoryEntity } from 'src/modules/ticket-category/entities/ticket-category.entity';
import { VoucherRedemptionEntity } from 'src/modules/voucher/entities/voucher-redemption.entity';
import { VoucherEntity } from 'src/modules/voucher/entities/voucher.entity';
import { UserEntity } from 'src/modules/user/entity/user.entity';
import { config } from 'dotenv';

config();

export default new DataSource({
  type: 'mysql',
  host: process.env.DB_HOST || '127.0.0.1',
  port: parseInt(process.env.DB_PORT || '3306', 10),
  username: process.env.DB_USERNAME || 'root',
  password: process.env.DB_PASSWORD || 'root',
  database: process.env.DB_DATABASE || 'booking',
  synchronize: false,
  entities: [
    UserEntity,
    ConcertEntity,
    TicketCategoryEntity,
    BookingEntity,
    BookingItemEntity,
    VoucherEntity,
    VoucherRedemptionEntity,
  ],
  migrations: ['src/core/database/migrations/*.ts'],
});
