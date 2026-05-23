import { ApiProperty, ApiPropertyOptional, OmitType } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { BaseDto } from 'src/core/base/base.dto';

export class ConcertDto extends BaseDto {
  @ApiProperty({
    example: 'Rocking Beats Festival',
    description: 'Name of the concert',
  })
  @IsString()
  @IsNotEmpty()
  @Expose()
  name!: string;

  @ApiPropertyOptional({
    example: 'A night of amazing music',
    description: 'Description of the concert',
  })
  @IsOptional()
  @IsString()
  @Expose()
  description?: string;
}

export class UpdateConcertDto extends OmitType(ConcertDto, [
  'id',
  'createdAt',
  'updatedAt',
  'deletedAt',
] as const) {}

export class CreateConcertDto extends UpdateConcertDto {}
