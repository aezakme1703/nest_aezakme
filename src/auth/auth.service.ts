import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service.js';
import { CreateUserDto } from '../users/dto/create-user.dto.js';
import { LoginDto } from './dto/login.dto.js';
import * as bcrypt from 'bcrypt';


@Injectable()
export class AuthService {
    constructor(private readonly usersService: UsersService){}
    
    register(dto: CreateUserDto) {
        return this.usersService.create(dto)
    }

    async login(dto: LoginDto) {
        const user = await this.usersService.findUserByLogin(dto.login)

        if (!user) {
            throw new UnauthorizedException('Incorrect login or password')
        }

        else {
            const isMatch = await bcrypt.compare(dto.password, user.password)

            if (isMatch) {
                const {password, ...result} = user
                return result
            }

            else {
                throw new UnauthorizedException('Incorrect login or password')
            }
        }
    }
}
