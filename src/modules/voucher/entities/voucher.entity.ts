import { BaseEntity } from 'src/core/base/base.entity';
import { Column, Entity, Unique } from 'typeorm';
import { DiscountType } from '../const/voucher.enum';

@Entity('vouchers')
@Unique(['code'])
export class VoucherEntity extends BaseEntity {
  @Column()
  code!: string;

  @Column()
  name!: string;

  @Column({ type: 'enum', enum: DiscountType })
  discountType!: DiscountType;

  @Column({ type: 'bigint' })
  discountValue!: string;

  @Column({ type: 'bigint' })
  maxDiscountAmount!: string;

  @Column({ type: 'bigint' })
  minOrderAmount!: string;

  @Column({ default: 0 })
  usageLimit!: number;

  @Column({ default: 0 })
  usedCount!: number;

  @Column({ default: 1 })
  perUserLimit!: number;

  @Column({ type: 'timestamp' })
  startsAt!: Date;

  @Column({ type: 'timestamp' })
  endsAt!: Date;
}
