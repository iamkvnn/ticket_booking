import {
  BadRequestException,
  ConflictException,
  HttpException,
} from '@nestjs/common';
import { of } from 'rxjs';
import { ERROR_CODE } from './const/const';
import { HttpExceptionFilter } from './filter/exception.filter';
import { JwtAuthGuard, RoleGuard } from './guard';
import { ResponseTransformInterceptor } from './interceptor';
import { validationPipeOptions } from './pipe';
import { createApiResponse, createPaginatedApiResponse } from './utils';
import { handleDbExceptions } from './utils/handle-db-exception';
import {
  comparePassword,
  generateRandomPassword,
  hashPassword,
  hashPasswordSync,
} from './utils/password.util';

describe('common utilities', () => {
  it('creates API response wrappers', () => {
    expect(createApiResponse({ ok: true }).data).toEqual({ ok: true });
    expect(createPaginatedApiResponse([1, 2], 10, 2, 2)).toMatchObject({
      data: [1, 2],
      totalItems: 10,
      totalPages: 5,
      currentPage: 2,
      itemsPerPage: 2,
    });
  });

  it('hashes and compares passwords', async () => {
    const hashed = await hashPassword('Secret@123');

    await expect(comparePassword('Secret@123', hashed)).resolves.toBe(true);
    await expect(comparePassword('', hashed)).resolves.toBe(false);
    expect(hashPasswordSync('Secret@123')).toEqual(expect.any(String));
    expect(generateRandomPassword(12)).toHaveLength(12);
  });

  it('throws when hashing empty password', async () => {
    await expect(hashPassword('')).rejects.toThrow('Password cannot be empty');
  });

  it('maps database duplicate errors', () => {
    expect(() => handleDbExceptions({ code: 'ER_DUP_ENTRY' })).toThrow(
      ConflictException,
    );
  });

  it('formats validation pipe errors', () => {
    const exception = validationPipeOptions.exceptionFactory?.([
      {
        property: 'email',
        constraints: { isEmail: 'email must be an email' },
        children: [],
      } as any,
    ]);

    expect(exception).toBeInstanceOf(BadRequestException);
  });
});

describe('common HTTP components', () => {
  it('transforms successful responses', (done) => {
    const interceptor = new ResponseTransformInterceptor();
    const context = {
      switchToHttp: () => ({
        getRequest: () => ({ url: '/api/v1/test' }),
      }),
    };

    interceptor
      .intercept(context as any, { handle: () => of({ hello: 'world' }) })
      .subscribe((result) => {
        expect(result).toMatchObject({
          success: true,
          data: { hello: 'world' },
          path: '/api/v1/test',
        });
        done();
      });
  });

  it('wraps health responses', (done) => {
    const interceptor = new ResponseTransformInterceptor();
    const context = {
      switchToHttp: () => ({
        getRequest: () => ({ url: '/health' }),
      }),
    };

    interceptor
      .intercept(context as any, { handle: () => of('ok') })
      .subscribe((result) => {
        expect(result).toMatchObject({
          success: true,
          data: 'ok',
          path: '/health',
        });
        done();
      });
  });

  it('formats exception responses', () => {
    const response = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    const host = {
      switchToHttp: () => ({
        getResponse: () => response,
        getRequest: () => ({ method: 'GET', url: '/boom' }),
      }),
    };
    const filter = new HttpExceptionFilter();

    filter.catch(
      new HttpException(
        { message: 'Boom', code: ERROR_CODE.INVALID_INPUT },
        418,
      ),
      host as any,
    );

    expect(response.status).toHaveBeenCalledWith(418);
    expect(response.json).toHaveBeenCalledWith(
      expect.objectContaining({ success: false, message: 'Boom' }),
    );
  });

  it('allows role guard when no role metadata exists', async () => {
    const reflector = {
      getAllAndOverride: jest.fn().mockReturnValue(undefined),
    };
    const userService = { findById: jest.fn() };
    const guard = new RoleGuard(reflector as any, userService as any);

    await expect(
      guard.canActivate({
        switchToHttp: () => ({ getRequest: () => ({ user: { id: 'u1' } }) }),
        getHandler: jest.fn(),
        getClass: jest.fn(),
      } as any),
    ).resolves.toBe(true);
  });

  it('delegates jwt guard public route handling', () => {
    const reflector = { getAllAndOverride: jest.fn().mockReturnValue(true) };
    const guard = new JwtAuthGuard(reflector as any);

    expect(
      guard.canActivate({ getHandler: jest.fn(), getClass: jest.fn() } as any),
    ).toBe(true);
  });
});
