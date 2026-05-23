import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RoleGuard } from 'src/common/guard';
import { UserModule } from 'src/modules/user/user.module';
import { TicketCategoryEntity } from 'src/modules/ticket-category/entities/ticket-category.entity';
import { ConcertsController } from './controller/concerts.controller';
import { ConcertsService } from './service/concerts.service';
import { ConcertEntity } from './entities/concert.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([ConcertEntity, TicketCategoryEntity]),
    UserModule,
  ],
  controllers: [ConcertsController],
  providers: [ConcertsService, RoleGuard],
  exports: [ConcertsService],
})
export class ConcertsModule {}
