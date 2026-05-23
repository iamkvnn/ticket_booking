import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RoleGuard } from 'src/common/guard';
import { UserModule } from 'src/modules/user/user.module';
import { TicketCategoryEntity } from 'src/modules/ticket-category/entities/ticket-category.entity';
import { VoucherRedemptionEntity } from 'src/modules/voucher/entities/voucher-redemption.entity';
import { VoucherEntity } from 'src/modules/voucher/entities/voucher.entity';
import { BookingsController } from './controller/bookings.controller';
import { BookingsService } from './service/bookings.service';
import { BookingItemEntity } from './entities/booking-item.entity';
import { BookingEntity } from './entities/booking.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      BookingEntity,
      BookingItemEntity,
      TicketCategoryEntity,
      VoucherEntity,
      VoucherRedemptionEntity,
    ]),
    UserModule,
  ],
  controllers: [BookingsController],
  providers: [BookingsService, RoleGuard],
  exports: [BookingsService],
})
export class BookingsModule {}
