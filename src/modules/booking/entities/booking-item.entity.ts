import { BaseEntity } from 'src/core/base/base.entity';
import { TicketCategoryEntity } from 'src/modules/ticket-category/entities/ticket-category.entity';
import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { BookingEntity } from './booking.entity';

@Entity('booking_items')
export class BookingItemEntity extends BaseEntity {
  @Column()
  bookingId!: string;

  @ManyToOne(() => BookingEntity, (booking) => booking.items, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'bookingId' })
  booking!: BookingEntity;

  @Column()
  ticketCategoryId!: string;

  @ManyToOne(() => TicketCategoryEntity, (category) => category.bookingItems)
  @JoinColumn({ name: 'ticketCategoryId' })
  ticketCategory!: TicketCategoryEntity;

  @Column()
  quantity!: number;

  @Column({ type: 'bigint' })
  unitPrice!: string;

  @Column({ type: 'bigint' })
  lineTotal!: string;
}
