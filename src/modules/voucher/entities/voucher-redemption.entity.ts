import { BaseEntity } from 'src/core/base/base.entity';
import { UserEntity } from 'src/modules/user/entity/user.entity';
import { Column, Entity, JoinColumn, ManyToOne, Unique } from 'typeorm';
import { VoucherEntity } from './voucher.entity';

@Entity('voucher_redemptions')
@Unique(['voucherId', 'userId'])
export class VoucherRedemptionEntity extends BaseEntity {
  @Column()
  voucherId!: string;

  @ManyToOne(() => VoucherEntity, { nullable: false })
  @JoinColumn({ name: 'voucherId' })
  voucher!: VoucherEntity;

  @Column()
  userId!: string;

  @ManyToOne(() => UserEntity, { nullable: false })
  @JoinColumn({ name: 'userId' })
  user!: UserEntity;

  @Column({ default: 0 })
  usedCount!: number;
}
