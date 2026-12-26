import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service.js';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from './entities/users.entity.js';
import { vi } from 'vitest';
import * as bcrypt from 'bcrypt';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { ILike } from 'typeorm';
vi.mock('bcrypt', () => ({
  hash: vi.fn().mockResolvedValue('hashed-password'),
}));


describe('UsersService', () => {
  let service: UsersService;
  let userRepositoryMock: {
    save: ReturnType<typeof vi.fn>;
    findOne: ReturnType<typeof vi.fn>;
    findOneBy: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    findAndCount: ReturnType<typeof vi.fn>;
    softDelete: ReturnType<typeof vi.fn>;
  };
  beforeEach(async () => {
    vi.clearAllMocks()
    userRepositoryMock = {
      save: vi.fn(),
      findOne: vi.fn(),
      findOneBy: vi.fn(),
      create: vi.fn(),
      findAndCount: vi.fn(),
      softDelete: vi.fn(),
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: getRepositoryToken(User),
          useValue: userRepositoryMock,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  // create
  it('should successfully create user', async () => {
      const dto = {
        login: 'test',
        password: '12345678',
        email: 'test@example.ru',
        age: 20,
        about: 'blablabla',
      };

      const createdUser = {
        ...dto,
        password: 'hashed-password',
      };

      const savedUser = {
        id: 1,
        ...createdUser,
      };

      userRepositoryMock.findOne.mockResolvedValue(null);
      userRepositoryMock.create.mockReturnValue(createdUser);
      userRepositoryMock.save.mockResolvedValue(savedUser);

      const result = await service.create(dto);

      expect(userRepositoryMock.findOne).toHaveBeenCalledWith({
        where: [
          { login: dto.login },
          { email: dto.email },
        ],
      });

      expect(bcrypt.hash).toHaveBeenCalledWith(dto.password, 12);

      expect(userRepositoryMock.create).toHaveBeenCalledWith({
        ...dto,
        password: 'hashed-password',
      });

      expect(userRepositoryMock.save).toHaveBeenCalledWith(createdUser);

      expect(result).toEqual({
        id: 1,
        login: dto.login,
        email: dto.email,
        age: dto.age,
        about: dto.about,
      });

      expect(result).not.toHaveProperty('password');
    });

  it('should throw ConflictException when login already exists', async () => {
      const dto = {
        login: 'test',
        password: '12345678',
        email: 'test@example.ru',
        age: 20,
        about: 'blablabla',
      };

      const existingUser = {
        id: 1,
        login: 'test',
        password: '12345678',
        email: 'test123@example.ru',
        age: 20,
        about: 'blablabla',
      };

      userRepositoryMock.findOne.mockResolvedValue(existingUser)

      await expect(service.create(dto)).rejects.toThrow(ConflictException)

      expect(userRepositoryMock.findOne).toHaveBeenCalledWith({
          where: [
            {login: dto.login},
            {email: dto.email},
        ]
      })

      expect(bcrypt.hash).not.toHaveBeenCalled()
      expect(userRepositoryMock.create).not.toHaveBeenCalled()
      expect(userRepositoryMock.save).not.toHaveBeenCalled()

  });
  it('should throw ConflictException when email already exists', async () => {
      const dto = {
        login: 'test',
        password: '12345678',
        email: 'test@example.ru',
        age: 20,
        about: 'blablabla',
      };

      const existingUser = {
        id: 1,
        login: 'test123',
        password: '12345678',
        email: 'test@example.ru',
        age: 20,
        about: 'blablabla',
      };

      userRepositoryMock.findOne.mockResolvedValue(existingUser)

      await expect(service.create(dto)).rejects.toThrow(ConflictException)

      expect(userRepositoryMock.findOne).toHaveBeenCalledWith({
          where: [
            {login: dto.login},
            {email: dto.email},
        ]
      })

      expect(bcrypt.hash).not.toHaveBeenCalled()
      expect(userRepositoryMock.create).not.toHaveBeenCalled()
      expect(userRepositoryMock.save).not.toHaveBeenCalled()
  });


  // findUserByLogin
  it('should successfully find user by login', async () => {

    const foundUser = {
        id: 1,
        login: 'test',
        email: 'test@example.ru',
        age: 20,
        about: 'blablabla',
    };

    userRepositoryMock.findOne.mockResolvedValue(foundUser)

    const result = await service.findUserByLogin('test');

    expect(userRepositoryMock.findOne).toHaveBeenCalledWith({
          where: { login: 'test' }
    })
    expect(result).toEqual(foundUser)
  })

  // findUserById
  it('should successfully find user by ID', async () => {

    const foundUser = {
        id: 1,
        login: 'test',
        email: 'test@example.ru',
        age: 20,
        about: 'blablabla',
    };

    userRepositoryMock.findOne.mockResolvedValue(foundUser)

    const result = await service.findById(1);

    expect(userRepositoryMock.findOne).toHaveBeenCalledWith({
          where: { id: 1 },
          select: {
            id: true,
            login: true,
            email: true,
            age: true,
            about: true,
          }
      })
      
    expect(result).toEqual(foundUser)
  })
  it('should throw NotFoundException when user not found by ID', async () => {

    userRepositoryMock.findOne.mockResolvedValue(null)

    await expect(service.findById(999)).rejects.toThrow(NotFoundException)

    expect(userRepositoryMock.findOne).toHaveBeenCalledWith({
          where: { id: 999 },
          select: {
            id: true,
            login: true,
            email: true,
            age: true,
            about: true,
          }
      })
  })

  // findUser (with pagination)
  it('should successfully return paginated users', async () => {
    const users = [
      {
          id: 1,
          login: 'test',
          email: 'test@example.ru',
          age: 20,
          about: 'blablabla',
        },
        {
          id: 2,
          login: 'test123',
          email: 'tes123@example.ru',
          age: 21,
          about: 'blablabla123',
        },
        {
          id: 3,
          login: 'no',
          email: 'no@example.ru',
          age: 32,
          about: 'nonono',
        }
    ]
    const count = 3

    const expected = {
      items: users,
      total_users: count,
    };
    const dto = {
      search: '',
      page: 1,
      limit: 25
    }

    userRepositoryMock.findAndCount.mockResolvedValue([users, count])

    const result = await service.findUser(dto);

    expect(userRepositoryMock.findAndCount).toHaveBeenCalledWith({
          select: {
                id: true,
                login: true,
                email: true,
                age: true,
                about: true
            },
            where: dto.search ? { login: ILike(`%${dto.search}%`) }: {},

            order: {
                login: "ASC",
            },
            skip: (dto.page - 1) * dto.limit,
            take: dto.limit
      })
      
    expect(result).toEqual(expected)
  })
  it('should successfully return paginated users with search', async () => {
    const users = [
      {
          id: 1,
          login: 'test',
          email: 'test@example.ru',
          age: 20,
          about: 'blablabla',
        },
        {
          id: 2,
          login: 'test123',
          email: 'tes123@example.ru',
          age: 21,
          about: 'blablabla123',
        },
    ]
    const count = 2

    const expected = {
      items: users,
      total_users: count,
    };
    const dto = {
      search: 'test',
      page: 1,
      limit: 25
    }

    userRepositoryMock.findAndCount.mockResolvedValue([users, count])

    const result = await service.findUser(dto);

    expect(userRepositoryMock.findAndCount).toHaveBeenCalledWith({
          select: {
                id: true,
                login: true,
                email: true,
                age: true,
                about: true
            },
            where: dto.search ? { login: ILike(`%${dto.search}%`) }: {},

            order: {
                login: "ASC",
            },
            skip: (dto.page - 1) * dto.limit,
            take: dto.limit
      })
      
    expect(result).toEqual(expected)
  })

  // updateUser
  it('should successfully update user', async () => {
    const foundUser = {
      id: 1,
      login: 'test',
      password: 'old-password',
      email: 'test@example.ru',
      age: 20,
      about: 'blablabla',
      deletedAt: null,
    };
    const dto = {
      password: 'new-password',
      email: 'testNew@example.ru',
      age: 32,
      about: '12313123123123',
    };

    userRepositoryMock.findOneBy.mockResolvedValue(foundUser)
    userRepositoryMock.save.mockImplementation(async (user) => user)

    const result = await service.updateUser(1, dto);

    expect(userRepositoryMock.findOneBy).toHaveBeenCalledWith({
      id: 1,
    });
    expect(bcrypt.hash).toHaveBeenCalledWith('new-password', 12);
    expect(userRepositoryMock.save).toHaveBeenCalledWith({
      ...foundUser,
      password: 'hashed-password',
      email: 'testNew@example.ru',
      age: 32,
      about: '12313123123123',
    });
    expect(userRepositoryMock.save).toHaveBeenCalledOnce()
    expect(result).toEqual({
        id: 1,
        login: 'test',
        email: 'testNew@example.ru',
        age: 32,
        about: '12313123123123',
    });

    expect(result).not.toHaveProperty('password');
    expect(result).not.toHaveProperty('deletedAt');
  })
  it('should throw NotFoundException when user not exists', async () => {
    const dto = {
      password: 'new-password',
      email: 'testNew@example.ru',
      age: 32,
      about: '12313123123123',
    };
    userRepositoryMock.findOneBy.mockResolvedValue(null)

    await expect(service.updateUser(1, dto)).rejects.toThrow(NotFoundException)
    expect(userRepositoryMock.findOneBy).toHaveBeenCalledWith({ id: 1 });
    expect(userRepositoryMock.save).not.toHaveBeenCalled()
    expect(bcrypt.hash).not.toHaveBeenCalled()
  })

  // deleteUser
  it('should successfully soft delete user', async () => {
    const foundUser = {
      id: 1,
      login: 'test',
      password: 'old-password',
      email: 'test@example.ru',
      age: 20,
      about: 'blablabla',
      deletedAt: null,
    };

    userRepositoryMock.findOneBy.mockResolvedValue(foundUser)
    userRepositoryMock.softDelete.mockResolvedValue(null)

    const result = await service.deleteUser(1);

    expect(userRepositoryMock.findOneBy).toHaveBeenCalledWith({
      id: 1,
    });
    expect(userRepositoryMock.softDelete).toHaveBeenCalledOnce()
    expect(userRepositoryMock.softDelete).toHaveBeenCalledWith({id: 1})

    expect(result).toEqual('User was deleted successfully')

  })
  it('should throw NotFoundException when user not exists', async () => {
    userRepositoryMock.findOneBy.mockResolvedValue(null)
    await expect(service.deleteUser(1)).rejects.toThrow(NotFoundException)

    expect(userRepositoryMock.findOneBy).toHaveBeenCalledWith({
      id: 1,
    });
    expect(userRepositoryMock.softDelete).not.toHaveBeenCalled()
  })

});
