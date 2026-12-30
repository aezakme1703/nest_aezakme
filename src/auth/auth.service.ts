import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service.js';
import { CreateUserDto } from '../users/dto/create-user.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { EntityManager} from 'typeorm';
import crypto from 'node:crypto';
import { PasswordService } from '../common/services/password.service.js';
import { DataSource } from 'typeorm';
import { RefreshTokenDto } from './dto/refresh-token.dto.js';
import { ConfigService } from '@nestjs/config';
import { RefreshTokenRepository } from './refresh-token.repository.js';
import { TokenService } from './token.service.js';


@Injectable()
export class AuthService {
    constructor(
        private readonly usersService: UsersService,
        private readonly tokenService: TokenService,
        private readonly dataSource: DataSource,
        private readonly passwordService: PasswordService,
        private readonly refreshTokenRepository: RefreshTokenRepository,
    ){}
    
    async register(dto: CreateUserDto) {
        return this.dataSource.transaction(async (entityManager) => {
            const user = await this.usersService.create(dto, entityManager)
            return this.generateTokens(user.id, user.login, entityManager)
        })
    }

    async login(dto: LoginDto) {
        const user = await this.usersService.findUserByLogin(dto.login)

        if (!user) {
            throw new UnauthorizedException('Incorrect login or password')
        }

        const isMatch = await this.passwordService.compare(dto.password, user.password)
        if (!isMatch) throw new UnauthorizedException('Incorrect login or password')

        return this.generateTokens(user.id, user.login, this.dataSource.manager)

    }

    async logout(dto: RefreshTokenDto) {
        const tokenHash = crypto.createHash('sha256').update(dto.refresh_token).digest('hex');
        await this.refreshTokenRepository.deleteByHash(tokenHash)
        return 'You are logged out successfully!'
    }

    getProfile(id: number) {
        return this.usersService.findById(id)
    }
    
    async refresh(dto: RefreshTokenDto) {
        const tokenHash = crypto.createHash('sha256').update(dto.refresh_token).digest('hex');

        return this.dataSource.transaction(async (entityManager) => {
            const foundToken = await this.refreshTokenRepository.findByHash(tokenHash, entityManager)
            if (!foundToken || foundToken.expiresAt < new Date() || foundToken.user.deletedAt !== null) {
                throw new UnauthorizedException('Token is invalid or expired');
            }
            await this.refreshTokenRepository.deleteById(foundToken.id, entityManager);

            return this.generateTokens(foundToken.user.id, foundToken.user.login, entityManager)
        })
    }

    private async generateTokens(userId: number, login: string, entityManager: EntityManager) {
        const access_token = this.tokenService.generateAccessToken(userId, login)

        const refresh_token = await this.refreshTokenRepository.save(userId, entityManager)

        return { access_token, refresh_token }
    }
}
