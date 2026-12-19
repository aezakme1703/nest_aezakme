import * as bcrypt from 'bcrypt';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service.js';
import { CreateUserDto } from '../users/dto/create-user.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { JwtService } from '@nestjs/jwt';
import { RefreshToken } from './entities/refresh-token.entity.js';
import { EntityManager, Repository } from 'typeorm';
import crypto from 'node:crypto';
import { DataSource } from 'typeorm';
import { RefreshTokenDto } from './dto/refresh-token.dto.js';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from '../users/entities/users.entity.js';


@Injectable()
export class AuthService {
    constructor(
        private readonly usersService: UsersService,
        private readonly jwtService: JwtService,
        private readonly dataSource: DataSource,
        private readonly configService: ConfigService,

        @InjectRepository(RefreshToken)
        private readonly refreshTokenRepository: Repository<RefreshToken>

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

        const isMatch = await bcrypt.compare(dto.password, user.password)
        if (!isMatch) throw new UnauthorizedException('Incorrect login or password')

        return this.generateTokens(user.id, user.login, this.dataSource.manager)

    }

    async logout(dto: RefreshTokenDto) {
        const tokenHash = crypto.createHash('sha256').update(dto.refresh_token).digest('hex');
        await this.refreshTokenRepository.delete({ tokenHash })
        return 'You are logged out successfully!'
    }

    getProfile(id: number) {
        return this.usersService.findById(id)
    }
    
    async refresh(dto: RefreshTokenDto) {
        const tokenHash = crypto.createHash('sha256').update(dto.refresh_token).digest('hex');

        return this.dataSource.transaction(async (entityManager) => {
            const refreshTokenRepository = entityManager.getRepository(RefreshToken);

            const foundToken = await refreshTokenRepository
                .createQueryBuilder('refreshToken')
                .innerJoinAndSelect('refreshToken.user', 'user')
                .withDeleted()
                .setLock('pessimistic_write')
                .where('refreshToken.tokenHash = :tokenHash', { tokenHash })
                .getOne();

            if (!foundToken || foundToken.expiresAt < new Date() || foundToken.user.deletedAt !== null) {
                throw new UnauthorizedException('Token is invalid or expired');
            }

            await refreshTokenRepository.delete({ id: foundToken.id });
            return this.generateTokens(foundToken.user.id, foundToken.user.login, entityManager)
        })
    }


    private async saveRefreshToken(userId: number, entityManager: EntityManager) {
        const token = crypto.randomBytes(32).toString('base64url');
        const hash = crypto.createHash('sha256').update(token).digest('hex');
        const repository = entityManager.getRepository(RefreshToken);

        const refreshExpiresIn = this.configService.getOrThrow<number>('jwt.refreshExpiresInMs');

        const refreshToken = repository.create({
            user: { id: userId },
            tokenHash: hash,
            expiresAt: new Date(Date.now() + refreshExpiresIn)
        })
        await entityManager.save(RefreshToken, refreshToken);
        return token;
    }


    private async generateTokens(userId: number, login: string, entityManager: EntityManager) {
        const payload = { sub: userId, login: login, tokenType: 'access' };
        const access_token = this.jwtService.sign(payload)

        const refresh_token = await this.saveRefreshToken(userId, entityManager)

        return { access_token, refresh_token }
    }
}
