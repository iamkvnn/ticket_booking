import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateConcertDto, UpdateConcertDto } from '../dto/concert.dto';
import { ConcertEntity } from '../entities/concert.entity';
import { PaginatedApiQuery } from 'src/common/dto';

@Injectable()
export class ConcertsService {
  constructor(
    @InjectRepository(ConcertEntity)
    private readonly concertRepository: Repository<ConcertEntity>,
  ) {}

  getAll(query: PaginatedApiQuery) {
    const qb = this.concertRepository.createQueryBuilder('concert');
    if (query.search) {
      qb.where('(concert.name LIKE :search OR concert.id LIKE :search)', {
        search: `%${query.search}%`,
      });
    }
    qb.skip((query.page - 1) * query.limit).take(query.limit);
    return qb.getManyAndCount();
  }

  async findById(id: string) {
    const concert = await this.concertRepository.findOne({
      where: { id },
    });
    if (!concert) {
      throw new NotFoundException('Concert not found');
    }
    return concert;
  }

  create(dto: CreateConcertDto) {
    const concert = this.concertRepository.create({
      name: dto.name,
      description: dto.description,
    });
    return this.concertRepository.save(concert);
  }

  async update(id: string, dto: UpdateConcertDto) {
    const concert = await this.findById(id);
    Object.assign(concert, dto);
    return this.concertRepository.save(concert);
  }
}
