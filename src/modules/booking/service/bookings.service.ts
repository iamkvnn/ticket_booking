import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { TicketCategoryEntity } from 'src/modules/ticket-category/entities/ticket-category.entity';
import { UserService } from 'src/modules/user/service/user.service';
import { DiscountType } from 'src/modules/voucher/const/voucher.enum';
import { VoucherRedemptionEntity } from 'src/modules/voucher/entities/voucher-redemption.entity';
import { VoucherEntity } from 'src/modules/voucher/entities/voucher.entity';
import {
  DataSource,
  EntityManager,
  In,
  LessThanOrEqual,
  Repository,
} from 'typeorm';
import { BookingStatus } from '../const/booking-status.enum';
import { BookingFilterDto } from '../dto/booking-filter.dto';
import { ReserveBookingDto } from '../dto/booking.dto';
import { BookingItemEntity } from '../entities/booking-item.entity';
import { BookingEntity } from '../entities/booking.entity';

@Injectable()
export class BookingsService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(BookingsService.name);
  private readonly reservationTtlMs = 15 * 60 * 1000;
  private readonly reservationExpiryIntervalMs = 60 * 1000;
  private reservationExpiryTimer?: NodeJS.Timeout;

  constructor(
    @InjectRepository(BookingEntity)
    private readonly bookingRepository: Repository<BookingEntity>,
    private readonly dataSource: DataSource,
    private readonly userService: UserService,
  ) {}

  onModuleInit() {
    this.reservationExpiryTimer = setInterval(() => {
      void this.expireReservations()
        .then(({ expiredCount }) => {
          this.logger.log(`Expired ${expiredCount} reservations`);
        })
        .catch((error) => {
          this.logger.error('Failed to auto-cancel expired bookings', error);
        });
    }, this.reservationExpiryIntervalMs);
  }

  onModuleDestroy() {
    if (this.reservationExpiryTimer) {
      clearInterval(this.reservationExpiryTimer);
    }
  }

  getMyBookings(userId: string, query: BookingFilterDto) {
    const qb = this.bookingRepository
      .createQueryBuilder('booking')
      .where('booking.userId = :userId', { userId })
      .leftJoinAndSelect('booking.items', 'item')
      .leftJoinAndSelect('item.ticketCategory', 'ticketCategory');

    if (query.search) {
      qb.andWhere('booking.id LIKE :search', { search: `%${query.search}%` });
    }

    if (query.status) {
      qb.andWhere('booking.status = :status', { status: query.status });
    }

    qb.skip((query.page - 1) * query.limit).take(query.limit);

    return qb.getManyAndCount();
  }

  getAll(query: BookingFilterDto) {
    const qb = this.bookingRepository
      .createQueryBuilder('booking')
      .leftJoinAndSelect('booking.items', 'item')
      .leftJoinAndSelect('item.ticketCategory', 'ticketCategory');

    if (query.search) {
      qb.andWhere('booking.id LIKE :search', { search: `%${query.search}%` });
    }

    if (query.status) {
      qb.andWhere('booking.status = :status', { status: query.status });
    }

    qb.skip((query.page - 1) * query.limit).take(query.limit);

    return qb.getManyAndCount();
  }

  async findOne(userId: string, id: string) {
    const booking = await this.bookingRepository.findOne({
      where: { id },
      relations: { items: { ticketCategory: true } },
    });
    const user = await this.userService.findById(userId);
    if (!booking || (booking.userId !== userId && user.role !== 'admin')) {
      throw new NotFoundException('Booking not found');
    }
    return booking;
  }

  async reserve(userId: string, dto: ReserveBookingDto) {
    const normalizedKey = dto.idempotencyKey.trim();

    const existing = await this.findByIdempotencyKey(userId, normalizedKey);
    if (existing) {
      return existing;
    }

    try {
      return await this.dataSource.transaction(async (manager) => {
        const { bookingItems, subtotal } = await this.createBookingItems(
          manager,
          dto,
        );

        const { voucher, discount } = await this.applyVoucherIfNeeded(
          manager,
          userId,
          dto.voucherCode,
          subtotal,
        );

        const booking = manager.create(BookingEntity, {
          userId,
          voucherId: voucher?.id ?? null,
          idempotencyKey: normalizedKey,
          status: BookingStatus.WAITING_PAYMENT,
          subtotalAmount: String(subtotal),
          discountAmount: String(discount),
          totalAmount: String(subtotal > discount ? subtotal - discount : 0),
          expiresAt: new Date(Date.now() + this.reservationTtlMs),
          items: bookingItems,
        });

        return manager.save(booking);
      });
    } catch (error) {
      const existing = await this.findByIdempotencyKey(userId, normalizedKey);
      if (existing) {
        return existing;
      }
      throw error;
    }
  }

  async cancelBooking(userId: string, id: string) {
    await this.findOne(userId, id);
    return this.updateBookingStatus(id, BookingStatus.CANCELLED);
  }

  async payBooking(userId: string, id: string) {
    await this.findOne(userId, id);
    return this.updateBookingStatus(id, BookingStatus.PAID);
  }

  async updateBookingStatus(id: string, nextStatus: BookingStatus) {
    return this.dataSource.transaction(async (manager) => {
      const booking = await manager.findOne(BookingEntity, {
        where: { id },
        relations: { items: true },
      });
      if (!booking) {
        throw new NotFoundException('Booking not found');
      }

      if (booking.status === nextStatus) {
        return booking;
      }

      if (booking.status !== BookingStatus.WAITING_PAYMENT) {
        throw new BadRequestException(
          'Only bookings in waiting payment status can be updated',
        );
      }

      if (
        nextStatus === BookingStatus.PAID &&
        booking.expiresAt <= new Date()
      ) {
        throw new BadRequestException('Booking has expired');
      }

      await this.transitionBookingStatus(manager, booking, nextStatus);
      if (nextStatus === BookingStatus.CANCELLED) {
        await this.releaseReservedTickets(manager, booking);
        await this.releaseVoucherIfAny(manager, booking);
      } else if (nextStatus === BookingStatus.PAID) {
        await this.markTicketsSold(manager, booking);
      }

      return { ...booking, status: nextStatus };
    });
  }

  private async expireReservations() {
    const expired = await this.bookingRepository.find({
      where: {
        status: BookingStatus.WAITING_PAYMENT,
        expiresAt: LessThanOrEqual(new Date()),
      },
      relations: { items: true },
    });

    for (const booking of expired) {
      await this.updateBookingStatus(booking.id, BookingStatus.CANCELLED);
    }

    return { expiredCount: expired.length };
  }

  private async createBookingItems(
    manager: EntityManager,
    dto: ReserveBookingDto,
  ) {
    const requestedByCategory = dto.items.reduce((map, item) => {
      map.set(item.ticketCategoryId, item.quantity);
      return map;
    }, new Map<string, number>());
    const categoryIds = [...requestedByCategory.keys()];
    const categories = await manager.find(TicketCategoryEntity, {
      where: { id: In(categoryIds) },
      relations: { concert: true },
    });

    if (categories.length !== categoryIds.length) {
      throw new NotFoundException('Ticket category not found');
    }

    let subtotal = 0;
    const bookingItems: BookingItemEntity[] = [];
    for (const category of categories) {
      if (!category.isActive) {
        throw new BadRequestException(`Ticket category ${category.name} is not active`);
      }
      const quantity = requestedByCategory.get(category.id)!;
      await this.reserveTicketCategory(manager, category, quantity);

      const unitPrice = Number(category.price);
      const lineTotal = unitPrice * quantity;
      subtotal += lineTotal;
      bookingItems.push(
        manager.create(BookingItemEntity, {
          ticketCategoryId: category.id,
          ticketCategory: category,
          quantity,
          unitPrice: String(unitPrice),
          lineTotal: String(lineTotal),
        }),
      );
    }
    return { bookingItems, subtotal };
  }

  private async reserveTicketCategory(
    manager: EntityManager,
    category: TicketCategoryEntity,
    quantity: number,
  ) {
    const result = await manager
      .createQueryBuilder()
      .update(TicketCategoryEntity)
      .set({
        reservedQuantity: () => 'reservedQuantity + :quantity',
      })
      .where('id = :id', { id: category.id })
      .andWhere('isActive = true')
      .andWhere('totalQuantity - reservedQuantity - soldQuantity >= :quantity')
      .setParameter('quantity', quantity)
      .execute();

    if (!result.affected) {
      throw new BadRequestException(`Not enough tickets for ${category.name}`);
    }
  }

  private async applyVoucherIfNeeded(
    manager: EntityManager,
    userId: string,
    code: string | undefined,
    subtotal: number,
  ) {
    if (!code) {
      return { voucher: null, discount: 0 };
    }

    const voucher = await manager.findOne(VoucherEntity, {
      where: { code: code.trim().toUpperCase() },
    });
    if (!voucher) {
      throw new NotFoundException('Voucher not found');
    }

    const now = new Date();
    if (voucher.startsAt > now || voucher.endsAt < now) {
      throw new BadRequestException('Voucher is not active');
    }
    if (subtotal < Number(voucher.minOrderAmount)) {
      throw new BadRequestException(
        'Order amount does not meet voucher minimum',
      );
    }

    const voucherUsageResult = await manager
      .createQueryBuilder()
      .update(VoucherEntity)
      .set({
        usedCount: () => 'usedCount + 1',
      })
      .where('id = :id', { id: voucher.id })
      .andWhere('usedCount < usageLimit')
      .execute();

    if (!voucherUsageResult.affected) {
      throw new BadRequestException('Voucher usage limit reached');
    }

    await this.incrementVoucherRedemptionUsage(manager, voucher, userId);

    return {
      voucher,
      discount: this.calculateDiscount(voucher, subtotal),
    };
  }

  private calculateDiscount(voucher: VoucherEntity, subtotal: number) {
    const discountValue = Number(voucher.discountValue);
    const maxDiscountAmount = Number(voucher.maxDiscountAmount);
    const raw =
      voucher.discountType === DiscountType.PERCENTAGE
        ? (subtotal * discountValue) / 100
        : discountValue;
    const capped = raw < maxDiscountAmount ? raw : maxDiscountAmount;
    return capped < subtotal ? capped : subtotal;
  }

  private async incrementVoucherRedemptionUsage(
    manager: EntityManager,
    voucher: VoucherEntity,
    userId: string,
  ) {
    await manager.query(
      `
        INSERT IGNORE INTO voucher_redemptions
          (id, voucherId, userId, usedCount, createdAt, updatedAt)
        VALUES
          (UUID(), ?, ?, 0, CURRENT_TIMESTAMP(6), CURRENT_TIMESTAMP(6))
      `,
      [voucher.id, userId],
    );

    const result = await manager
      .createQueryBuilder()
      .update(VoucherRedemptionEntity)
      .set({
        usedCount: () => 'usedCount + 1',
      })
      .where('voucherId = :voucherId', { voucherId: voucher.id })
      .andWhere('userId = :userId', { userId })
      .andWhere('usedCount < :perUserLimit', {
        perUserLimit: voucher.perUserLimit,
      })
      .execute();

    if (!result.affected) {
      throw new BadRequestException('Voucher per-user limit reached');
    }
  }

  private async transitionBookingStatus(
    manager: EntityManager,
    booking: BookingEntity,
    nextStatus: BookingStatus,
  ) {
    const result = await manager
      .createQueryBuilder()
      .update(BookingEntity)
      .set({ status: nextStatus })
      .where('id = :id', { id: booking.id })
      .andWhere('status = :status', { status: booking.status })
      .execute();

    if (!result.affected) {
      throw new ConflictException('Booking status was changed concurrently');
    }
  }

  private async releaseReservedTickets(
    manager: EntityManager,
    booking: BookingEntity,
  ) {
    for (const item of booking.items) {
      await manager
        .createQueryBuilder()
        .update(TicketCategoryEntity)
        .set({
          reservedQuantity: () => 'GREATEST(reservedQuantity - :quantity, 0)',
        })
        .where('id = :id', { id: item.ticketCategoryId })
        .setParameter('quantity', item.quantity)
        .execute();
    }
  }

  private async markTicketsSold(
    manager: EntityManager,
    booking: BookingEntity,
  ) {
    for (const item of booking.items) {
      const result = await manager
        .createQueryBuilder()
        .update(TicketCategoryEntity)
        .set({
          reservedQuantity: () => 'reservedQuantity - :quantity',
          soldQuantity: () => 'soldQuantity + :quantity',
        })
        .where('id = :id', { id: item.ticketCategoryId })
        .andWhere('reservedQuantity >= :quantity')
        .setParameter('quantity', item.quantity)
        .execute();

      if (!result.affected) {
        throw new ConflictException('Reserved ticket quantity is inconsistent');
      }
    }
  }

  private async releaseVoucherIfAny(
    manager: EntityManager,
    booking: BookingEntity,
  ) {
    if (!booking.voucherId) {
      return;
    }

    await manager
      .createQueryBuilder()
      .update(VoucherEntity)
      .set({
        usedCount: () => 'GREATEST(usedCount - 1, 0)',
      })
      .where('id = :id', { id: booking.voucherId })
      .execute();

    await manager
      .createQueryBuilder()
      .update(VoucherRedemptionEntity)
      .set({
        usedCount: () => 'GREATEST(usedCount - 1, 0)',
      })
      .where('voucherId = :voucherId', { voucherId: booking.voucherId })
      .andWhere('userId = :userId', { userId: booking.userId })
      .execute();
  }

  private findByIdempotencyKey(userId: string, idempotencyKey: string) {
    return this.bookingRepository.findOne({
      where: { userId, idempotencyKey },
      relations: { items: { ticketCategory: true } },
    });
  }
}
