import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service.js';
import { UsersService } from '../users/users.service.js';
import { JwtService } from '@nestjs/jwt';
import { DataSource } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { getRepositoryToken } from '@nestjs/typeorm';
import { RefreshToken } from './entities/refresh-token.entity.js';
import { UnauthorizedException } from '@nestjs/common';
import { vi } from 'vitest';
import crypto from 'node:crypto';

vi.mock('bcrypt', () => ({
  compare: vi.fn().mockImplementation(
    async (_data: string, _encrypted: string): Promise<boolean> => true,
  ),
}));
import * as bcrypt from 'bcrypt';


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
    createQueryBuilder: ReturnType<typeof vi.fn>;
  };
  let refreshTokenRepositoryForManager: {
    create: ReturnType<typeof vi.fn>;
    createQueryBuilder: ReturnType<typeof vi.fn>;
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

  let queryBuilderMock: {
    innerJoinAndSelect: ReturnType<typeof vi.fn>;
    withDeleted: ReturnType<typeof vi.fn>;
    where: ReturnType<typeof vi.fn>;
    andWhere: ReturnType<typeof vi.fn>;
    setLock: ReturnType<typeof vi.fn>;
    getOne: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
      vi.clearAllMocks();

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

        queryBuilderMock = {
            innerJoinAndSelect: vi.fn().mockReturnThis(),
            withDeleted: vi.fn().mockReturnThis(),
            where: vi.fn().mockReturnThis(),
            andWhere: vi.fn().mockReturnThis(),
            setLock: vi.fn().mockReturnThis(),
            getOne: vi.fn(),
        };

      refreshTokenRepositoryMock = {
        delete: vi.fn().mockResolvedValue({ affected: 1 }),
        createQueryBuilder: vi.fn().mockReturnValue(queryBuilderMock),
      };
      refreshTokenRepositoryForManager = {
        create: vi.fn((data) => data),
        createQueryBuilder: vi.fn().mockReturnValue(queryBuilderMock),
        delete: refreshTokenRepositoryMock.delete,
    };



      

      entityManagerMock = {
        getRepository: vi.fn().mockReturnValue(refreshTokenRepositoryForManager),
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

    
  });

  it('should return user profile', async () => {
        const user = {
          id: 42,
          login: 'john',
          email: 'john@example.com',
          age: 43,
          about: "Something..."
        };

        usersServiceMock.findById.mockResolvedValue(user)
        
        const result = await service.getProfile(42);

        expect(result).toEqual(user);

        // Проверяем, что зависимость вызвалась правильно
        expect(usersServiceMock.findById)
            .toHaveBeenCalledWith(42);
      })



      it('should throw UnauthorizedException if user does not exist', async () => {
        usersServiceMock.findUserByLogin.mockResolvedValue(null)

        await expect(service.login({login: "john", password: "Pa$$w0rd"})).rejects.toThrow(UnauthorizedException)
        expect(jwtServiceMock.sign).not.toHaveBeenCalled()
      })


      it('should throw UnauthorizedException if password is incorrect', async () => {
        const user = {
            id: 42,
            login: 'john',
            password: 'hashed-password',
        };
        
        usersServiceMock.findUserByLogin.mockResolvedValue(user)
        vi.mocked(bcrypt.compare).mockImplementation(async () => false);

        await expect(service.login({login: 'john', password: 'wrong'})).rejects.toThrow(UnauthorizedException)

        expect(bcrypt.compare).toHaveBeenCalledWith('wrong', 'hashed-password')
        expect(usersServiceMock.findUserByLogin).toHaveBeenCalledWith('john')
        expect(jwtServiceMock.sign).not.toHaveBeenCalled();
      })

      it('should login user and return tokens', async () => {
        const user = {
            id: 42,
            login: 'john',
            password: 'hashed-password',
        };
        usersServiceMock.findUserByLogin.mockResolvedValue(user)
        jwtServiceMock.sign.mockReturnValue('fake-access-token')
        vi.mocked(bcrypt.compare).mockImplementation(async () => true);

        const result = await service.login({
                login: 'john',
                password: 'password',
        });

        
        expect(bcrypt.compare).toHaveBeenCalledWith('password', 'hashed-password')
        expect(jwtServiceMock.sign).toHaveBeenCalledWith({
            sub: 42,
            login: 'john',
            tokenType: 'access',
        });
        expect(result.access_token).toBe('fake-access-token');
        expect(result.refresh_token).toBeDefined();
        expect(entityManagerMock.save).toHaveBeenCalledOnce();
      })



      // refresh
      it('should rotate refresh token successfully', async () => {
        const dto = {
            refresh_token: 'old-refresh-token',
        };
        const user = {
            id: 42,
            login: 'testuser',
            deletedAt: null,
        };
        const foundToken = {
            id: 10,
            expiresAt: new Date(Date.now() + 60000),
            user,
        };

        queryBuilderMock.getOne.mockResolvedValue(foundToken);
        jwtServiceMock.sign.mockReturnValue('new-access-token')
        configServiceMock.getOrThrow.mockReturnValue(3600000);

        const result = await service.refresh(dto);
        expect(result.access_token).toBe('new-access-token')
        expect(result.refresh_token).toBeDefined()
        expect(refreshTokenRepositoryForManager.delete).toHaveBeenCalledWith({id: 10})
        expect(entityManagerMock.save).toHaveBeenCalled()

        expect(jwtServiceMock.sign).toHaveBeenCalledWith({
            sub: 42,
            login: 'testuser',
            tokenType: 'access',
        })

        expect(queryBuilderMock.getOne).toHaveBeenCalled()
      })

    it('should throw UnauthorizedException when refresh token is not found', async () => {
        const dto = {
            refresh_token: 'old-refresh-token',
        };
        queryBuilderMock.getOne.mockResolvedValue(null);

        await expect(service.refresh(dto)).rejects.toThrow(UnauthorizedException)

        expect(refreshTokenRepositoryForManager.delete).not.toHaveBeenCalled();
        expect(entityManagerMock.save).not.toHaveBeenCalled();
        expect(jwtServiceMock.sign).not.toHaveBeenCalled();
        expect(queryBuilderMock.getOne).toHaveBeenCalled();
    })
    it('should throw UnauthorizedException when refresh token expired', async () => {
        const dto = {
            refresh_token: 'old-refresh-token',
        };
        const user = {
            id: 42,
            login: 'testuser',
            deletedAt: null,
        };
        const foundToken = {
            id: 10,
            expiresAt: new Date(Date.now() - 60000),
            user,
        };
        queryBuilderMock.getOne.mockResolvedValue(foundToken);
        await expect(service.refresh(dto)).rejects.toThrow(UnauthorizedException)

        expect(refreshTokenRepositoryForManager.delete).not.toHaveBeenCalled();
        expect(entityManagerMock.save).not.toHaveBeenCalled();
        expect(jwtServiceMock.sign).not.toHaveBeenCalled();
        expect(queryBuilderMock.getOne).toHaveBeenCalled();

    })

    it('should throw UnauthorizedException when refresh token has found but user deleted', async () => {
        const dto = {
            refresh_token: 'old-refresh-token',
        };
        const user = {
            id: 42,
            login: 'testuser',
            deletedAt: new Date(),
        };
        const foundToken = {
            id: 10,
            expiresAt: new Date(Date.now() + 60000),
            user,
        };
        queryBuilderMock.getOne.mockResolvedValue(foundToken);
        await expect(service.refresh(dto)).rejects.toThrow(UnauthorizedException)
        expect(refreshTokenRepositoryForManager.delete).not.toHaveBeenCalled()
        expect(jwtServiceMock.sign).not.toHaveBeenCalled()
        expect(queryBuilderMock.getOne).toHaveBeenCalled()

    })
    it('should reject reused refresh token', async () => {
        const dto = {
            refresh_token: 'old-refresh-token',
        };
        const user = {
            id: 42,
            login: 'testuser',
            deletedAt: null,
        };
        const foundToken = {
            id: 10,
            expiresAt: new Date(Date.now() + 60000),
            user,
        };

        queryBuilderMock.getOne.mockResolvedValue(foundToken);
        jwtServiceMock.sign.mockReturnValue('new-access-token')

        const result1 = await service.refresh(dto);
        expect(result1.access_token).toBe('new-access-token')
        expect(result1.refresh_token).toBeDefined()
        expect(refreshTokenRepositoryForManager.delete).toHaveBeenCalledWith({id: 10})
        expect(entityManagerMock.save).toHaveBeenCalled()

        expect(jwtServiceMock.sign).toHaveBeenCalledWith({
            sub: 42,
            login: 'testuser',
            tokenType: 'access',
        })

        expect(queryBuilderMock.getOne).toHaveBeenCalled()

        const deleteCalls = refreshTokenRepositoryForManager.delete.mock.calls.length;
        const saveCalls = entityManagerMock.save.mock.calls.length;
        const signCalls = jwtServiceMock.sign.mock.calls.length;

        queryBuilderMock.getOne.mockResolvedValue(null);
        await expect(service.refresh(dto)).rejects.toThrow(UnauthorizedException)
        expect(refreshTokenRepositoryForManager.delete).toHaveBeenCalledTimes(deleteCalls)
        expect(entityManagerMock.save).toHaveBeenCalledTimes(saveCalls)
        expect(jwtServiceMock.sign).toHaveBeenCalledTimes(signCalls)
        expect(queryBuilderMock.getOne).toHaveBeenCalledTimes(2)
    })


    // register
    it('should register user and return tokens', async () => {
        const dto = {
            login: "test",
            email: "test@example.com",
            password: "Pa$$w0rd",
            age: 30,
            about: "test"
        }
        const user = {
            id: 42,
            login: 'test',
        };
        usersServiceMock.create.mockResolvedValue(user);

        const result = await service.register(dto)
        expect(usersServiceMock.create).toHaveBeenCalledWith(dto, entityManagerMock)
        expect(usersServiceMock.create).toHaveBeenCalledOnce()


        expect(result.access_token).toBe('fake-access-token');
        expect(result.refresh_token).toBeDefined()

        expect(jwtServiceMock.sign).toHaveBeenCalledWith({
            sub: 42,
            login: 'test',
            tokenType: 'access',
        });
        expect(entityManagerMock.save).toHaveBeenCalledOnce()
    })



});


