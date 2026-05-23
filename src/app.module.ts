import { Module } from '@nestjs/common';
import { AuthModule } from './modules/auth/auth.module';
import { UserModule } from './modules/user/user.module';
import { ConfigModule } from '@nestjs/config';
import config from './config/config';
import { DatabaseModule } from './core/database/database.module';
import { BookingsModule } from './modules/booking/bookings.module';
import { ConcertsModule } from './modules/concert/concerts.module';
import { TicketCategoriesModule } from './modules/ticket-category/ticket-categories.module';
import { VouchersModule } from './modules/voucher/vouchers.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      load: [config],
      isGlobal: true,
    }),
    DatabaseModule,
    AuthModule,
    UserModule,
    ConcertsModule,
    TicketCategoriesModule,
    BookingsModule,
    VouchersModule,
  ],
})
export class AppModule {}
