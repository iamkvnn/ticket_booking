import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';
import { BaseDto } from 'src/core/base/base.dto';
import { DiscountType } from '../const/voucher.enum';

export class VoucherDto extends BaseDto {
  @ApiProperty({
    example: 'FLASHSALE20',
    description: 'Unique code for the voucher',
  })
  @Expose()
  code!: string;

  @ApiProperty({
    example: 'Flash Sale 20%',
    description: 'Name of the voucher',
  })
  @Expose()
  name!: string;

  @ApiProperty({
    enum: DiscountType,
    example: DiscountType.PERCENTAGE,
    description: 'Type of discount',
  })
  @Expose()
  discountType!: DiscountType;

  @ApiProperty({
    example: '20',
    description:
      'Percentage value for percentage vouchers, or money in the smallest currency unit for fixed vouchers',
  })
  @Expose()
  discountValue!: string;

  @ApiProperty({
    example: '200000',
    description: 'Maximum discount amount in the smallest currency unit',
  })
  @Expose()
  maxDiscountAmount!: string;

  @ApiProperty({
    example: '500000',
    description: 'Minimum order amount in the smallest currency unit',
  })
  @Expose()
  minOrderAmount!: string;

  @ApiProperty({ example: 1000, description: 'Total usage limit' })
  @Expose()
  usageLimit!: number;

  @ApiProperty({
    example: 42,
    description: 'Number of times the voucher has been used',
  })
  @Expose()
  usedCount!: number;

  @ApiProperty({ example: 1, description: 'Usage limit per user' })
  @Expose()
  perUserLimit!: number;

  @ApiProperty({
    example: '2026-01-01T00:00:00.000Z',
    description: 'Start date and time when the voucher becomes valid',
  })
  @Expose()
  startsAt!: Date;

  @ApiProperty({
    example: '2026-12-31T23:59:59.000Z',
    description: 'End date and time when the voucher expires',
  })
  @Expose()
  endsAt!: Date;
}
