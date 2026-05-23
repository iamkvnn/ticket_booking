import { ApiProperty, OmitType, PickType } from '@nestjs/swagger';
import { Expose } from 'class-transformer';
import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsNumberString,
  IsString,
  Min,
} from 'class-validator';
import { BaseDto } from 'src/core/base/base.dto';

export class TicketCategoryDto extends BaseDto {
  @ApiProperty({
    example: '97b86f2d-a785-4325-9c18-4b99dd71a001',
    description: 'Concert id that owns this category',
  })
  @Expose()
  concertId!: string;

  @ApiProperty({ example: 'VIP', description: 'Ticket category name' })
  @IsString()
  @IsNotEmpty()
  @Expose()
  name!: string;

  @ApiProperty({
    example: '1200000',
    description: 'Ticket price in the smallest currency unit, stored as bigint',
  })
  @IsNumberString({ no_symbols: true })
  @Expose()
  price!: string;

  @ApiProperty({ example: 500, description: 'Total inventory quantity' })
  @IsInt()
  @Min(0)
  @Expose()
  totalQuantity!: number;

  @ApiProperty({ example: 30, description: 'Temporarily reserved quantity' })
  @Expose()
  reservedQuantity!: number;

  @ApiProperty({ example: 120, description: 'Confirmed sold quantity' })
  @Expose()
  soldQuantity!: number;

  @ApiProperty({
    example: true,
    description: 'Whether this category is sellable',
  })
  @IsBoolean()
  @Expose()
  isActive!: boolean;
}

export class UpdateTicketCategoryDto extends PickType(TicketCategoryDto, [
  'name',
  'price',
  'totalQuantity',
  'isActive',
] as const) {}

export class CreateTicketCategoryDto extends OmitType(UpdateTicketCategoryDto, [
  'isActive',
] as const) {}
