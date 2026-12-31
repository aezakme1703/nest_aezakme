import { BadRequestException, ConflictException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { PasswordService } from '../common/services/password.service.js';
import { EntityManager, ILike, Repository } from 'typeorm';
import { User } from './entities/users.entity.js';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UsersQueryDto } from './dto/users-query.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { ChangePasswordDto } from './dto/change-password.dto.js';

@Injectable()
export class UsersService {
    constructor(
        @InjectRepository(User)
        private readonly userRepository: Repository<User>,
        private readonly passwordService: PasswordService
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


        const passwordHash = await this.passwordService.hash(dto.password)
        const user = repo.create(
            {
                login: dto.login,
                email: dto.email,
                age: dto.age,
                about: dto.about,
                password: passwordHash,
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

        return {items: users, total_users: count}
    }


    async updateUser(id: number, dto: UpdateUserDto) {
        if (
            dto.email === undefined &&
            dto.age === undefined &&
            dto.about === undefined
        ) {
            throw new BadRequestException(
                'At least one field must be provided'
            )
        }
        
        const user = await this.userRepository.findOneBy({id})
        if (!user) {
            throw new NotFoundException(`User with ID ${id} not found`)
        }
        
        if (dto.email !== undefined) {
            user.email = dto.email
        }
        if (dto.age !== undefined) {
            user.age = dto.age
        }
        if (dto.about !== undefined) {
            user.about = dto.about
        }

        const updatedUser = await this.userRepository.save(user)
        const {password, deletedAt, ...result} = updatedUser
        return result
    }


    async deleteUser(id: number) {
        const user = await this.userRepository.findOneBy({id})
        if (!user) {
            throw new NotFoundException(`User with ID ${id} not found`)
        }

        await this.userRepository.softDelete({id: id})

        return 'User was deleted successfully'
    }


    async changePassword(id: number, dto: ChangePasswordDto) {
        const user = await this.userRepository.findOneBy({id})
        if (!user) {
            throw new NotFoundException(`User not found`)
        }

        const isMatch = await this.passwordService.compare(dto.oldPassword, user.password)
        if (!isMatch) {
            throw new UnauthorizedException('Current password is incorrect');
        }

        user.password = await this.passwordService.hash(dto.newPassword)
        await this.userRepository.save(user);
        return 'Password changed successfully';
    }


}
