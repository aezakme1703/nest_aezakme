import { vi } from 'vitest';
import * as bcrypt from 'bcrypt';
import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service.js';
import { UsersService } from '../users/users.service.js';
import { JwtService } from '@nestjs/jwt';
import { DataSource } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { getRepositoryToken } from '@nestjs/typeorm';
import { RefreshToken } from './entities/refresh-token.entity.js';
import { UnauthorizedException } from '@nestjs/common';


// объединяет все тесты, относящиеся к AuthService
describe('AuthService', () => {
  let service: AuthService

  let usersServiceMock: {
    create: ReturnType<typeof vi.fn>
    findUserByLogin: ReturnType<typeof vi.fn>
    findById: ReturnType<typeof vi.fn>
  }
  let jwtServiceMock: {
    sign: ReturnType<typeof vi.fn>;
  };

  let configServiceMock: {
    getOrThrow: ReturnType<typeof vi.fn>;
  };

  let refreshTokenRepositoryMock: {
    delete: ReturnType<typeof vi.fn>;
  };
  let entityManagerMock: {
    getRepository: ReturnType<typeof vi.fn>;
    save: ReturnType<typeof vi.fn>;
  };

  let dataSourceMock: {
      transaction: ReturnType<typeof vi.fn>;
      manager: typeof entityManagerMock;
  };


  beforeEach(async () => {
      usersServiceMock = {
          create: vi.fn(),
          findUserByLogin: vi.fn(),
          findById: vi.fn(),
      };

      jwtServiceMock = {
          sign: vi.fn().mockReturnValue('fake-access-token'),
      };

      configServiceMock = {
          getOrThrow: vi.fn().mockReturnValue(86400000),
      };

      refreshTokenRepositoryMock = {
          delete: vi.fn().mockResolvedValue({ affected: 1 }),
      };

      const refreshTokenRepositoryForManager = {
          create: vi.fn((data) => data),
      };

      entityManagerMock = {
          getRepository: vi.fn().mockReturnValue(
              refreshTokenRepositoryForManager,
          ),
          save: vi.fn().mockResolvedValue(undefined),
      };

      dataSourceMock = {
          manager: entityManagerMock,

          transaction: vi.fn(async (callback) => {
              return callback(entityManagerMock);
          }),
      };

      const module: TestingModule = await Test.createTestingModule({
          providers: [
              AuthService,

              {
                  provide: UsersService,
                  useValue: usersServiceMock,
              },

              {
                  provide: JwtService,
                  useValue: jwtServiceMock,
              },

              {
                  provide: DataSource,
                  useValue: dataSourceMock,
              },

              {
                  provide: ConfigService,
                  useValue: configServiceMock,
              },

              {
                  provide: getRepositoryToken(RefreshToken),
                  useValue: refreshTokenRepositoryMock,
              },
          ],
      }).compile();

      service = module.get<AuthService>(AuthService);

      it('should return user profile', async () => {
        // тестовые данные
        const user = {
          id: 42,
          login: 'john',
          email: 'john@example.com',
          age: 43,
          about: "Something..."
        };

        usersServiceMock.findById.mockResolvedValue(user)
        
        // Вызываем настоящий метод
        const result = await service.getProfile(42);

        // Проверяем результат
        expect(result).toEqual(user);

        // Проверяем, что зависимость вызвалась правильно
        expect(usersServiceMock.findById)
            .toHaveBeenCalledWith(42);
      })



      it('should throw UnauthorizedException if user does not exist', async () => {
        usersServiceMock.findUserByLogin.mockResolvedValue(null)

        expect(service.login({login: "john", password: "Pa$$w0rd"})).rejects.toThrow(UnauthorizedException)
        expect(jwtServiceMock.sign).not.toHaveBeenCalled()
      })
      it('should throw UnauthorizedException if password is incorrect', async () => {
        const user = {
            id: 42,
            login: 'john',
            password: 'hashed password',
        };
        usersServiceMock.findUserByLogin.mockResolvedValue(user)
        const bcryptSpy = vi.spyOn(bcrypt, 'compare').mockImplementation(async () => false);

        expect(service.login({login: 'john', password: 'wrong'})).rejects.toThrow(UnauthorizedException)

        expect(bcryptSpy).toHaveBeenCalledWith('wrong-password', 'hashed-password')

        expect(jwtServiceMock.sign).not.toHaveBeenCalled();
      })

      it('should login user and return tokens', async () => {
        const user = {
            id: 42,
            login: 'john',
            password: 'hashed password',
        };
        usersServiceMock.findUserByLogin.mockResolvedValue(user)
        const bcryptSpy = vi.spyOn(bcrypt, 'compare').mockImplementation(async () => true);

        const result = await service.login({
                login: 'john',
                password: '123456',
        });

        expect(bcryptSpy).toHaveBeenCalledWith('right-password', 'hashed-password')
        expect(jwtServiceMock.sign).toHaveBeenCalledWith({
            sub: 1,
            login: 'john',
            tokenType: 'access',
        });
        expect(result.access_token).toBe('fake-access-token');
        expect(result.refresh_token).toBeDefined();
        expect(entityManagerMock.save).toHaveBeenCalledOnce();
      })

  });

  afterEach(() => {
      vi.restoreAllMocks();
  });
});


