import { BaseEntity } from 'src/core/base/base.entity';
import { TicketCategoryEntity } from 'src/modules/ticket-category/entities/ticket-category.entity';
import { Column, Entity, OneToMany } from 'typeorm';

@Entity('concerts')
export class ConcertEntity extends BaseEntity {
  @Column()
  name!: string;

  @Column({ type: 'text', nullable: true })
  description?: string | null;

  @OneToMany(() => TicketCategoryEntity, (category) => category.concert, {
    cascade: true,
    orphanedRowAction: 'delete',
  })
  ticketCategories!: TicketCategoryEntity[];
}
