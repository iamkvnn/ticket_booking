import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString } from 'class-validator';

export class PaginatedApiQuery {
  @ApiProperty({ description: 'Current page', example: 1, default: 1 })
  @IsOptional()
  @IsNumber()
  page: number = 1;

  @ApiProperty({ description: 'Items per page', example: 10, default: 10 })
  @IsOptional()
  @IsNumber()
  limit: number = 10;

  @ApiProperty({
    description: 'query string for search',
    type: 'string',
    required: false,
  })
  @IsString()
  @IsOptional()
  search?: string;
}
