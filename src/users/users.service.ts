import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { User } from './entities/users.entity.js';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateUserDto } from './dto/create-user.dto.js';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
    constructor(
        @InjectRepository(User)
        private readonly userRepository: Repository<User>
    ){}

    async create(dto: CreateUserDto) {
        const passwordHash = await bcrypt.hash(dto.password, 12);
        const user = this.userRepository.create(
            {
                ...dto,
                password: passwordHash
            }
        );
        return this.userRepository.save(user);
    }

    findAll() {
        return this.userRepository.find()
    }
}
