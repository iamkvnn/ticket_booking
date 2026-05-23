import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TicketCategoryEntity } from '../entities/ticket-category.entity';
import {
  CreateTicketCategoryDto,
  UpdateTicketCategoryDto,
} from '../dto/ticket-category.dto';

@Injectable()
export class TicketCategoriesService {
  constructor(
    @InjectRepository(TicketCategoryEntity)
    private readonly categoryRepository: Repository<TicketCategoryEntity>,
  ) {}

  getAllByConcert(concertId: string) {
    return this.categoryRepository.find({
      where: { concertId },
    });
  }

  async availability(concertId: string) {
    const categories = await this.getAllByConcert(concertId);
    return categories.map((category) => ({
      id: category.id,
      name: category.name,
      totalQuantity: category.totalQuantity,
      reservedQuantity: category.reservedQuantity,
      soldQuantity: category.soldQuantity,
      availableQuantity:
        category.totalQuantity -
        category.reservedQuantity -
        category.soldQuantity,
      isActive: category.isActive,
    }));
  }

  async create(concertId: string, dto: CreateTicketCategoryDto) {
    const category = this.categoryRepository.create({
      concertId,
      name: dto.name,
      price: dto.price,
      totalQuantity: dto.totalQuantity,
      reservedQuantity: 0,
      soldQuantity: 0,
      isActive: true,
    });
    return this.categoryRepository.save(category);
  }

  async update(id: string, dto: UpdateTicketCategoryDto) {
    const category = await this.categoryRepository.findOne({ where: { id } });
    if (!category) {
      throw new NotFoundException('Ticket category not found');
    }

    const nextTotal = dto.totalQuantity ?? category.totalQuantity;
    if (nextTotal < category.reservedQuantity + category.soldQuantity) {
      throw new BadRequestException(
        'Total quantity cannot be less than committed tickets',
      );
    }

    Object.assign(category, dto);
    return this.categoryRepository.save(category);
  }
}
