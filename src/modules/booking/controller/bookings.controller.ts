import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiHeader,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { HasRole, User } from 'src/common/decorator';
import { JwtAuthGuard, RoleGuard } from 'src/common/guard';
import { UserRole } from 'src/modules/user/const/user.const';
import { BookingsService } from '../service/bookings.service';
import {
  BookingDto,
  ReserveBookingDto,
  UpdateBookingStatusDto,
} from '../dto/booking.dto';
import {
  createApiResponseDto,
  createPaginatedApiResponseDto,
} from 'src/common/dto';
import {
  createApiResponse,
  createPaginatedApiResponse,
} from 'src/common/utils';
import { plainToInstance } from 'class-transformer';
import { BookingStatus } from '../const/booking-status.enum';
import { BookingFilterDto } from '../dto/booking-filter.dto';

@ApiTags('Bookings')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RoleGuard)
@Controller({ path: 'bookings', version: '1' })
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Get('mine')
  @ApiOperation({ summary: 'Get my bookings' })
  @ApiResponse({
    status: 200,
    description: 'List of user bookings with details',
    type: createPaginatedApiResponseDto(BookingDto),
  })
  async getMyBookings(
    @User('id') userId: string,
    @Query() query: BookingFilterDto,
  ) {
    const [bookings, total] = await this.bookingsService.getMyBookings(
      userId,
      query,
    );
    return createPaginatedApiResponse(
      plainToInstance(BookingDto, bookings, { excludeExtraneousValues: true }),
      total,
      query.page,
      query.limit,
    );
  }

  @HasRole(UserRole.ADMIN)
  @Get()
  @ApiOperation({ summary: 'List all bookings' })
  @ApiQuery({ name: 'status', enum: BookingStatus, required: false })
  @ApiResponse({
    status: 200,
    description: 'List of bookings with details',
    type: createPaginatedApiResponseDto(BookingDto),
  })
  async getAll(@Query() query: BookingFilterDto) {
    const [bookings, total] = await this.bookingsService.getAll(query);
    return createPaginatedApiResponse(
      plainToInstance(BookingDto, bookings, { excludeExtraneousValues: true }),
      total,
      query.page,
      query.limit,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get one booking by id' })
  @ApiResponse({
    status: 200,
    description: 'Booking details',
    type: createApiResponseDto(BookingDto),
  })
  async getOne(@User('id') userId: string, @Param('id') id: string) {
    return createApiResponse(
      plainToInstance(
        BookingDto,
        await this.bookingsService.findOne(userId, id),
        {
          excludeExtraneousValues: true,
        },
      ),
    );
  }

  @Post('reserve')
  @ApiOperation({ summary: 'Reserve tickets with optional voucher' })
  @ApiResponse({
    status: 201,
    description: 'Booking reserved successfully',
    type: createApiResponseDto(BookingDto),
  })
  async reserve(@User('id') userId: string, @Body() dto: ReserveBookingDto) {
    return createApiResponse(
      plainToInstance(
        BookingDto,
        await this.bookingsService.reserve(userId, dto),
        { excludeExtraneousValues: true },
      ),
    );
  }

  @Post(':id/cancel')
  @ApiOperation({ summary: 'Cancel my waiting payment booking' })
  @ApiResponse({
    status: 201,
    description: 'Booking cancelled successfully',
    type: createApiResponseDto(BookingDto),
  })
  async cancel(@User('id') userId: string, @Param('id') id: string) {
    return createApiResponse(
      plainToInstance(
        BookingDto,
        await this.bookingsService.cancelBooking(userId, id),
        {
          excludeExtraneousValues: true,
        },
      ),
    );
  }

  @Post(':id/pay')
  @ApiOperation({ summary: 'Mock payment gateway callback for a booking' })
  @ApiResponse({
    status: 201,
    description: 'Booking paid successfully',
    type: createApiResponseDto(BookingDto),
  })
  async pay(@User('id') userId: string, @Param('id') id: string) {
    return createApiResponse(
      plainToInstance(
        BookingDto,
        await this.bookingsService.payBooking(userId, id),
        {
          excludeExtraneousValues: true,
        },
      ),
    );
  }

  @HasRole(UserRole.ADMIN)
  @Post(':id/status')
  @ApiOperation({ summary: 'Manually update booking status' })
  @ApiResponse({
    status: 200,
    description: 'Booking status updated successfully',
    type: createApiResponseDto(BookingDto),
  })
  async updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateBookingStatusDto,
  ) {
    return createApiResponse(
      plainToInstance(
        BookingDto,
        await this.bookingsService.updateBookingStatus(id, dto.status),
        {
          excludeExtraneousValues: true,
        },
      ),
    );
  }
}
