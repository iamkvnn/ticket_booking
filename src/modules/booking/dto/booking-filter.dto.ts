import { PaginatedApiQuery } from 'src/common/dto';
import { BookingStatus } from '../const/booking-status.enum';
import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';

export class BookingFilterDto extends PaginatedApiQuery {
  @ApiProperty({ enum: BookingStatus, required: false })
  @IsOptional()
  @IsEnum(BookingStatus)
  status?: BookingStatus;
}
