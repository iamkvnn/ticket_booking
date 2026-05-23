import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { UserService } from 'src/modules/user/service/user.service';
import { comparePassword } from 'src/common/utils';
import { LoginDto } from '../dto/login.dto';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UserEntity } from 'src/modules/user/entity/user.entity';
import { JwtPayload } from '../dto/jwt-payload';
import { LoginResponseDto } from '../dto/login.response.dto';

@Injectable()
export class AuthService {
  private readonly refreshExpire: any;
  private readonly refreshSecret: string;

  constructor(
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {
    this.refreshSecret = this.configService.get<string>('jwt.refresh.secret')!;
    this.refreshExpire = this.configService.get('jwt.refresh.expired');
  }

  async login(request: LoginDto): Promise<LoginResponseDto> {
    const user = await this.userService.findByEmail(request.email);
    const passwordMatch: boolean = await comparePassword(
      request.password,
      user.password,
    );
    if (!passwordMatch) {
      throw new BadRequestException('Email hoặc mật khẩu không đúng');
    }

    const { accessToken, refreshToken } = this.signTokenPair(user);

    return {
      accessToken,
      refreshToken,
      user: user,
    };
  }

  private signTokenPair(user: UserEntity) {
    const payload = { sub: user.id, email: user.email } as JwtPayload;
    const accessToken = this.jwtService.sign(payload);
    const refreshToken = this.jwtService.sign(payload, {
      secret: this.refreshSecret,
      expiresIn: this.refreshExpire,
    });
    return { accessToken, refreshToken };
  }

  async refreshToken(token: string): Promise<LoginResponseDto> {
    try {
      this.jwtService.verify(token, {
        secret: this.refreshSecret,
      });
    } catch (e: any) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const decoded = this.jwtService.decode(token) as JwtPayload;
    const user = await this.userService.findById(decoded.sub);

    const { accessToken, refreshToken } = this.signTokenPair(user);

    return {
      accessToken,
      refreshToken,
      user: user,
    };
  }
}
