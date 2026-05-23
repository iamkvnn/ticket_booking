import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import {
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsEnum,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { BookingItemDto, ReserveBookingItemDto } from './booking-item.dto';
import { BaseDto } from 'src/core/base/base.dto';
import { BookingStatus } from '../const/booking-status.enum';

export class BookingDto extends BaseDto {
  @ApiProperty({ example: '97b86f2d-a785-4325-9c18-4b99dd71a002' })
  @Expose()
  userId!: string;

  @ApiProperty({ type: [BookingItemDto] })
  @Type(() => BookingItemDto)
  @Expose()
  items!: BookingItemDto[];

  @ApiProperty({ enum: BookingStatus, example: BookingStatus.WAITING_PAYMENT })
  @Expose()
  status!: BookingStatus;

  @ApiProperty({
    example: '2400000',
    description: 'Subtotal in the smallest currency unit, stored as bigint',
  })
  @Expose()
  subtotalAmount!: string;

  @ApiProperty({
    example: '200000',
    description: 'Discount in the smallest currency unit, stored as bigint',
  })
  @Expose()
  discountAmount!: string;

  @ApiProperty({
    example: '2200000',
    description: 'Final total in the smallest currency unit, stored as bigint',
  })
  @Expose()
  totalAmount!: string;

  @ApiProperty({ example: '2026-05-16T10:15:00.000Z' })
  @Expose()
  expiresAt!: Date;
}

export class ReserveBookingDto {
  @ApiProperty({
    type: [ReserveBookingItemDto],
  })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayUnique((o) => o.ticketCategoryId)
  @ValidateNested({ each: true })
  @Type(() => ReserveBookingItemDto)
  items!: ReserveBookingItemDto[];

  @ApiPropertyOptional({ example: 'FLASHSALE20' })
  @IsOptional()
  @IsString()
  voucherCode?: string;

  @ApiProperty({ example: 'idempotency-key' })
  @IsString()
  idempotencyKey!: string;
}

export class UpdateBookingStatusDto {
  @ApiProperty({ enum: BookingStatus, example: BookingStatus.WAITING_PAYMENT })
  @IsEnum(BookingStatus)
  status!: BookingStatus;
}
