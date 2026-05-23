import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import { comparePassword } from 'src/common/utils';
import { AuthService } from './auth.service';

jest.mock('src/common/utils', () => ({
  comparePassword: jest.fn(),
}));

describe('AuthService', () => {
  const user = {
    id: 'user-id',
    email: 'customer@booking.local',
    password: 'hashed',
  };
  const userService = {
    findByEmail: jest.fn(),
    findById: jest.fn(),
  };
  const jwtService = {
    sign: jest.fn(),
    verify: jest.fn(),
    decode: jest.fn(),
  };
  const configService = {
    get: jest.fn((key: string) => {
      if (key === 'jwt.refresh.secret') return 'refresh-secret';
      if (key === 'jwt.refresh.expired') return '7d';
      return undefined;
    }),
  };
  let service: AuthService;

  beforeEach(() => {
    jest.clearAllMocks();
    jwtService.sign
      .mockReturnValueOnce('access-token')
      .mockReturnValueOnce('refresh-token');
    service = new AuthService(
      userService as any,
      jwtService as any,
      configService as any,
    );
  });

  it('logs in and returns token pair', async () => {
    userService.findByEmail.mockResolvedValue(user);
    (comparePassword as jest.Mock).mockResolvedValue(true);

    await expect(
      service.login({ email: user.email, password: 'secret' }),
    ).resolves.toMatchObject({
      accessToken: 'access-token',
      refreshToken: 'refresh-token',
      user,
    });
  });

  it('rejects invalid password', async () => {
    userService.findByEmail.mockResolvedValue(user);
    (comparePassword as jest.Mock).mockResolvedValue(false);

    await expect(
      service.login({ email: user.email, password: 'bad' }),
    ).rejects.toThrow(BadRequestException);
  });

  it('refreshes a token', async () => {
    jwtService.verify.mockReturnValue(true);
    jwtService.decode.mockReturnValue({ sub: user.id, email: user.email });
    userService.findById.mockResolvedValue(user);
    jwtService.sign
      .mockReset()
      .mockReturnValueOnce('new-access')
      .mockReturnValueOnce('new-refresh');

    await expect(service.refreshToken('refresh-token')).resolves.toMatchObject({
      accessToken: 'new-access',
      refreshToken: 'new-refresh',
      user,
    });
  });

  it('rejects invalid refresh token', async () => {
    jwtService.verify.mockImplementation(() => {
      throw new Error('invalid');
    });

    await expect(service.refreshToken('bad-token')).rejects.toThrow(
      UnauthorizedException,
    );
  });
});
