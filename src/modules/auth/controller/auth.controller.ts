import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { AuthService } from '../service/auth.service';
import { createApiResponseDto } from 'src/common/dto';
import { createApiResponse } from 'src/common/utils';
import { UserDto } from 'src/modules/user/dto/user.dto';
import { plainToInstance } from 'class-transformer';
import { LoginDto } from '../dto/login.dto';
import { LoginResponseDto } from '../dto/login.response.dto';
import { RefreshDto } from '../dto/refresh.dto';
import { User } from 'src/common/decorator';
import { JwtAuthGuard } from 'src/common/guard';
import { UserService } from 'src/modules/user/service/user.service';

@ApiTags('Auth')
@Controller({ path: 'auth', version: '1' })
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly userService: UserService,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Get('me')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user info' })
  @ApiResponse({
    status: 200,
    description: 'Successfully retrieved user information',
  })
  async getMyInfo(@User() user) {
    const userData = await this.userService.findById(user.id);
    return createApiResponse(
      plainToInstance(UserDto, userData, { excludeExtraneousValues: true }),
    );
  }

  @Post('login')
  @ApiOperation({ summary: 'Login' })
  @ApiResponse({
    status: 200,
    description: 'Login successfully',
    type: createApiResponseDto(LoginResponseDto),
  })
  async login(@Body() dto: LoginDto) {
    return plainToInstance(
      LoginResponseDto,
      await this.authService.login(dto),
      { excludeExtraneousValues: true },
    );
  }

  @Post('refresh-token')
  @ApiOperation({ summary: 'Refresh JWT using refresh token' })
  @ApiResponse({
    status: 200,
    description: 'JWT refreshed successfully',
    type: createApiResponseDto(LoginResponseDto),
  })
  async refreshToken(@Body() refreshDto: RefreshDto) {
    return plainToInstance(
      LoginResponseDto,
      await this.authService.refreshToken(refreshDto.token),
      { excludeExtraneousValues: true },
    );
  }
}
