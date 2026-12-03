import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service.js';
import { CreateUserDto } from '../users/dto/create-user.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { JwtService } from '@nestjs/jwt';
import { RefreshToken } from './entities/refresh-token.entity.js';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import crypto from 'node:crypto';
import { InjectRepository } from '@nestjs/typeorm';


@Injectable()
export class AuthService {
    constructor(
        private readonly usersService: UsersService,
        private readonly jwtService: JwtService,
        @InjectRepository(RefreshToken)
        private readonly refreshTokenRepository: Repository<RefreshToken>
    ){}
    
    async register(dto: CreateUserDto) {
        const user = await this.usersService.create(dto)

        return this.generateTokens(user.id, user.login)
    }

    async login(dto: LoginDto) {
        const user = await this.usersService.findUserByLogin(dto.login)

        if (!user) {
            throw new UnauthorizedException('Incorrect login or password')
        }

        const isMatch = await bcrypt.compare(dto.password, user.password)
        if (!isMatch) throw new UnauthorizedException('Incorrect login or password')

        return this.generateTokens(user.id, user.login)

    }

    getProfile(id: number) {
        return this.usersService.findById(id)
    }

    private async saveRefreshToken(userId: number) {
        const token = crypto.randomBytes(32).toString('base64url');
        const hash = crypto.createHash('sha256').update(token).digest('hex');

        const refreshToken = this.refreshTokenRepository.create({
            user: { id: userId },
            tokenHash: hash,
            expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // Set expiration to 30 days from now
        })
        await this.refreshTokenRepository.save(refreshToken);
        return token;
    }


    private async generateTokens(userId: number, login: string) {
        const payload = { sub: userId, login: login, tokenType: 'access' };
        const access_token = this.jwtService.sign(payload)

        const refresh_token = await this.saveRefreshToken(userId)

        return { access_token, refresh_token }
    }
}
