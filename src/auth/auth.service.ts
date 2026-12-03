import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service.js';
import { CreateUserDto } from '../users/dto/create-user.dto.js';
import { LoginDto } from './dto/login.dto.js';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';


@Injectable()
export class AuthService {
    constructor(
        private readonly usersService: UsersService,
        private readonly jwtService: JwtService
    ){}
    
    register(dto: CreateUserDto) {
        return this.usersService.create(dto)
    }

    async login(dto: LoginDto) {
        const user = await this.usersService.findUserByLogin(dto.login)

        if (!user) {
            throw new UnauthorizedException('Incorrect login or password')
        }

        const isMatch = await bcrypt.compare(dto.password, user.password)
        if (!isMatch) throw new UnauthorizedException('Incorrect login or password')

        const payload = { sub: user.id, login: user.login};

        return {
            access_token: this.jwtService.sign(payload)
        }

    }

    getProfile(id: number) {
        return this.usersService.findById(id)
    }
}
