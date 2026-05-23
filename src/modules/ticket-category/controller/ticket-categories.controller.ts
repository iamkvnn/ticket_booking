import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { plainToInstance } from 'class-transformer';
import { HasRole } from 'src/common/decorator';
import { createApiResponseDto } from 'src/common/dto';
import { JwtAuthGuard, RoleGuard } from 'src/common/guard';
import { createApiResponse } from 'src/common/utils';
import { UserRole } from 'src/modules/user/const/user.const';
import {
  CreateTicketCategoryDto,
  TicketCategoryDto,
  UpdateTicketCategoryDto,
} from '../dto/ticket-category.dto';
import { TicketCategoriesService } from '../service/ticket-categories.service';

@ApiTags('Ticket Categories')
@ApiBearerAuth()
@Controller({ path: 'concerts/:concertId/ticket-categories', version: '1' })
@UseGuards(JwtAuthGuard, RoleGuard)
export class TicketCategoriesController {
  constructor(
    private readonly ticketCategoriesService: TicketCategoriesService,
  ) {}

  @Get()
  @ApiOperation({
    summary: 'Get ticket categories for a concert',
  })
  @ApiResponse({
    status: 200,
    description: 'Ticket categories for a concert',
    type: createApiResponseDto(TicketCategoryDto),
  })
  async getAll(@Param('concertId') concertId: string) {
    return createApiResponse(
      plainToInstance(
        TicketCategoryDto,
        await this.ticketCategoriesService.getAllByConcert(concertId),
        { excludeExtraneousValues: true },
      ),
    );
  }

  @Post()
  @HasRole(UserRole.ADMIN)
  @ApiOperation({ summary: 'Add ticket category to a concert' })
  @ApiResponse({
    status: 201,
    description: 'Ticket category created successfully',
    type: createApiResponseDto(TicketCategoryDto),
  })
  async create(
    @Param('concertId') concertId: string,
    @Body() dto: CreateTicketCategoryDto,
  ) {
    return createApiResponse(
      plainToInstance(
        TicketCategoryDto,
        await this.ticketCategoriesService.create(concertId, dto),
        { excludeExtraneousValues: true },
      ),
    );
  }

  @Put(':id')
  @HasRole(UserRole.ADMIN)
  @ApiOperation({
    summary: 'Update ticket category price, quantity or active flag',
  })
  @ApiResponse({
    status: 200,
    description: 'Ticket category updated successfully',
    type: createApiResponseDto(TicketCategoryDto),
  })
  async update(@Param('id') id: string, @Body() dto: UpdateTicketCategoryDto) {
    return createApiResponse(
      plainToInstance(
        TicketCategoryDto,
        await this.ticketCategoriesService.update(id, dto),
        { excludeExtraneousValues: true },
      ),
    );
  }
}
