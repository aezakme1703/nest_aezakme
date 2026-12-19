import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { EntityManager, ILike, Repository } from 'typeorm';
import { User } from './entities/users.entity.js';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateUserDto } from './dto/create-user.dto.js';
import * as bcrypt from 'bcrypt';
import { UsersQueryDto } from './dto/users-query.dto.js';

@Injectable()
export class UsersService {
    constructor(
        @InjectRepository(User)
        private readonly userRepository: Repository<User>
    ){}

    async create(dto: CreateUserDto, manager?: EntityManager) {
        const repo = manager ? manager.getRepository(User) : this.userRepository;

        const existingUser = await repo.findOne({
            where: [
                {login: dto.login},
                {email: dto.email},
            ]
        })

        if (existingUser) {
            if (existingUser.login === dto.login) {
                throw new ConflictException('Login already exists');
            }

            if (existingUser.email === dto.email) {
                throw new ConflictException('Email already exists');
            }
        }


        const passwordHash = await bcrypt.hash(dto.password, 12);
        const user = repo.create(
            {
                ...dto,
                password: passwordHash
            }
        );
        const savedUser = await repo.save(user)
        const {password, ...result} = savedUser
        return result
    }

    async findUserByLogin(login: string) {
        return this.userRepository.findOne({
            where: { login },
        });
    }

    async findById(id: number) {
        const user = await this.userRepository.findOne({where: { id }, select: {
            id: true,
            login: true,
            email: true,
            age: true,
            about: true,
        }})
        if (!user) throw new NotFoundException(`User with ID ${id} not found`);

        return user
    }


    async findUser(dto: UsersQueryDto) {
        const [users, count] =  await this.userRepository.findAndCount({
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

        return {users, total_users: count}
    }
}
