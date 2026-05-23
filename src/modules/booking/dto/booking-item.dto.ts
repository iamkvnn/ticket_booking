import { ApiProperty, PickType } from '@nestjs/swagger';
import { Expose, Transform } from 'class-transformer';
import { IsInt, IsUUID, Min } from 'class-validator';
import { BaseDto } from 'src/core/base/base.dto';

export class BookingItemDto extends BaseDto {
  @ApiProperty({
    example: 'VIP',
    description: 'Ticket category name when relation is loaded',
  })
  @Transform(({ obj }) => obj.ticketCategory?.name)
  @Expose()
  ticketCategory!: string;

  @ApiProperty({ example: 2 })
  @IsInt()
  @Min(1)
  @Expose()
  quantity!: number;

  @ApiProperty({
    example: '1200000',
    description: 'Unit price in the smallest currency unit, stored as bigint',
  })
  @Expose()
  unitPrice!: string;

  @ApiProperty({
    example: '2400000',
    description: 'Line total in the smallest currency unit, stored as bigint',
  })
  @Expose()
  lineTotal!: string;
}

export class ReserveBookingItemDto extends PickType(BookingItemDto, [
  'quantity',
] as const) {
  @ApiProperty({ example: '97b86f2d-a785-4325-9c18-4b99dd71a001' })
  @IsUUID()
  ticketCategoryId!: string;
}
