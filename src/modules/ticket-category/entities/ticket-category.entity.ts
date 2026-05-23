import { BaseEntity } from 'src/core/base/base.entity';
import { BookingItemEntity } from 'src/modules/booking/entities/booking-item.entity';
import { ConcertEntity } from 'src/modules/concert/entities/concert.entity';
import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
} from 'typeorm';

@Entity('ticket_categories')
export class TicketCategoryEntity extends BaseEntity {
  @Column()
  @Index()
  concertId!: string;

  @ManyToOne(() => ConcertEntity, (concert) => concert.ticketCategories, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'concertId' })
  concert!: ConcertEntity;

  @Column()
  name!: string;

  @Column({ type: 'bigint' })
  price!: string;

  @Column({ default: 0 })
  totalQuantity!: number;

  @Column({ default: 0 })
  reservedQuantity!: number;

  @Column({ default: 0 })
  soldQuantity!: number;

  @Column({ default: true })
  isActive!: boolean;

  @OneToMany(() => BookingItemEntity, (item) => item.ticketCategory)
  bookingItems!: BookingItemEntity[];
}
