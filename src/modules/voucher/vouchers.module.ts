import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RoleGuard } from 'src/common/guard';
import { UserModule } from 'src/modules/user/user.module';
import { VouchersController } from './controller/vouchers.controller';
import { VoucherRedemptionEntity } from './entities/voucher-redemption.entity';
import { VoucherEntity } from './entities/voucher.entity';
import { VouchersService } from './service/vouchers.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([VoucherEntity, VoucherRedemptionEntity]),
    UserModule,
  ],
  controllers: [VouchersController],
  providers: [VouchersService, RoleGuard],
  exports: [VouchersService],
})
export class VouchersModule {}
