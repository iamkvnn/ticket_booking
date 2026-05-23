import { BaseEntity } from 'src/core/base/base.entity';
import { UserEntity } from 'src/modules/user/entity/user.entity';
import { VoucherEntity } from 'src/modules/voucher/entities/voucher.entity';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  Unique,
} from 'typeorm';
import { BookingItemEntity } from './booking-item.entity';
import { BookingStatus } from '../const/booking-status.enum';

@Entity('bookings')
@Unique(['idempotencyKey', 'userId'])
export class BookingEntity extends BaseEntity {
  @Column({ type: 'varchar', length: 36 })
  userId!: string;

  @ManyToOne(() => UserEntity, { nullable: false })
  @JoinColumn({ name: 'userId' })
  user!: UserEntity;

  @Column({ type: 'varchar', length: 36, nullable: true })
  voucherId?: string | null;

  @ManyToOne(() => VoucherEntity, { nullable: true })
  @JoinColumn({ name: 'voucherId' })
  voucher?: VoucherEntity | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  idempotencyKey?: string | null;

  @Column({
    type: 'enum',
    enum: BookingStatus,
    default: BookingStatus.WAITING_PAYMENT,
  })
  status!: BookingStatus;

  @Column({ type: 'bigint' })
  subtotalAmount!: string;

  @Column({ type: 'bigint', default: 0 })
  discountAmount!: string;

  @Column({ type: 'bigint' })
  totalAmount!: string;

  @Column({ type: 'timestamp' })
  expiresAt!: Date;

  @OneToMany(() => BookingItemEntity, (item) => item.booking, {
    cascade: true,
  })
  items!: BookingItemEntity[];
}
