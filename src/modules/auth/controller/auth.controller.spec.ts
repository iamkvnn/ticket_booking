import { AuthController } from './auth.controller';

describe('AuthController', () => {
  const authService = {
    login: jest.fn(),
    refreshToken: jest.fn(),
  };
  const userService = {
    findById: jest.fn(),
  };
  let controller: AuthController;

  beforeEach(() => {
    jest.clearAllMocks();
    controller = new AuthController(authService as any, userService as any);
  });

  it('returns current user info', async () => {
    userService.findById.mockResolvedValue({
      id: 'user-id',
      name: 'Demo Customer',
      email: 'customer@booking.local',
      role: 'user',
    });

    await expect(
      controller.getMyInfo({ id: 'user-id' }),
    ).resolves.toMatchObject({
      data: {
        id: 'user-id',
        email: 'customer@booking.local',
      },
    });
  });

  it('logs in', async () => {
    authService.login.mockResolvedValue({
      accessToken: 'access',
      refreshToken: 'refresh',
      user: { id: 'user-id', email: 'customer@booking.local' },
    });

    await expect(
      controller.login({
        email: 'customer@booking.local',
        password: 'secret',
      }),
    ).resolves.toMatchObject({
      accessToken: 'access',
      refreshToken: 'refresh',
    });
  });

  it('refreshes token', async () => {
    authService.refreshToken.mockResolvedValue({
      accessToken: 'new-access',
      refreshToken: 'new-refresh',
      user: { id: 'user-id' },
    });

    await expect(
      controller.refreshToken({ token: 'refresh' }),
    ).resolves.toMatchObject({
      accessToken: 'new-access',
      refreshToken: 'new-refresh',
    });
  });
});
