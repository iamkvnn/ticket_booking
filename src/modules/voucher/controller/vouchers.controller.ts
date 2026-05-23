import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { plainToInstance } from 'class-transformer';
import { createApiResponseDto } from 'src/common/dto';
import { createApiResponse } from 'src/common/utils';
import { VoucherDto } from '../dto/voucher.dto';
import { VouchersService } from '../service/vouchers.service';
import { JwtAuthGuard } from 'src/common/guard';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller({ path: 'vouchers', version: '1' })
export class VouchersController {
  constructor(private readonly vouchersService: VouchersService) {}

  @Get()
  @ApiOperation({ summary: 'View seeded voucher campaigns' })
  @ApiResponse({
    status: 200,
    description: 'Seeded voucher campaigns',
    type: createApiResponseDto(VoucherDto),
  })
  async getAll() {
    return createApiResponse(
      plainToInstance(VoucherDto, await this.vouchersService.getAll(), {
        excludeExtraneousValues: true,
      }),
    );
  }
}
