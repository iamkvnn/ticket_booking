import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard, RoleGuard } from 'src/common/guard';
import { ConcertsService } from '../service/concerts.service';
import {
  ConcertDto,
  CreateConcertDto,
  UpdateConcertDto,
} from '../dto/concert.dto';
import {
  createApiResponse,
  createPaginatedApiResponse,
} from 'src/common/utils';
import { plainToInstance } from 'class-transformer';
import {
  createApiResponseDto,
  createPaginatedApiResponseDto,
  PaginatedApiQuery,
} from 'src/common/dto';
import { HasRole } from 'src/common/decorator';
import { UserRole } from 'src/modules/user/const/user.const';

@ApiTags('Concerts')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RoleGuard)
@Controller({ path: 'concerts', version: '1' })
export class ConcertsController {
  constructor(private readonly concertsService: ConcertsService) {}

  @Get()
  @ApiOperation({ summary: 'get all concerts' })
  @ApiResponse({
    status: 200,
    description: 'List of all concerts with details',
    type: createPaginatedApiResponseDto(ConcertDto),
  })
  async getAll(@Query() query: PaginatedApiQuery) {
    const [concerts, total] = await this.concertsService.getAll(query);
    return createPaginatedApiResponse(
      plainToInstance(ConcertDto, concerts, { excludeExtraneousValues: true }),
      total,
      query.page,
      query.limit,
    );
  }

  @Get(':id')
  @ApiOperation({
    summary: 'View concert details',
  })
  @ApiResponse({
    status: 200,
    description: 'Concert details',
    type: createApiResponseDto(ConcertDto),
  })
  async get(@Param('id') id: string) {
    return createApiResponse(
      plainToInstance(ConcertDto, await this.concertsService.findById(id), {
        excludeExtraneousValues: true,
      }),
    );
  }

  @Post()
  @HasRole(UserRole.ADMIN)
  @ApiOperation({
    summary: 'Create a concert with optional ticket categories',
  })
  @ApiResponse({
    status: 201,
    description: 'Concert created successfully',
    type: createApiResponseDto(ConcertDto),
  })
  async create(@Body() dto: CreateConcertDto) {
    return createApiResponse(
      plainToInstance(ConcertDto, await this.concertsService.create(dto), {
        excludeExtraneousValues: true,
      }),
    );
  }

  @Put(':id')
  @HasRole(UserRole.ADMIN)
  @ApiOperation({ summary: 'Update concert metadata' })
  @ApiResponse({
    status: 200,
    description: 'Concert updated successfully',
    type: createApiResponseDto(ConcertDto),
  })
  async update(@Param('id') id: string, @Body() dto: UpdateConcertDto) {
    return createApiResponse(
      plainToInstance(ConcertDto, await this.concertsService.update(id, dto), {
        excludeExtraneousValues: true,
      }),
    );
  }
}
