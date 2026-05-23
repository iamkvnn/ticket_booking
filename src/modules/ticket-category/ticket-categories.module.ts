import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RoleGuard } from 'src/common/guard';
import { UserModule } from 'src/modules/user/user.module';
import { TicketCategoriesController } from './controller/ticket-categories.controller';
import { TicketCategoryEntity } from './entities/ticket-category.entity';
import { TicketCategoriesService } from './service/ticket-categories.service';

@Module({
  imports: [TypeOrmModule.forFeature([TicketCategoryEntity]), UserModule],
  controllers: [TicketCategoriesController],
  providers: [TicketCategoriesService, RoleGuard],
  exports: [TicketCategoriesService],
})
export class TicketCategoriesModule {}
