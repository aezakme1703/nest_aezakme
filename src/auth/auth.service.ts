import * as bcrypt from 'bcrypt';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service.js';
import { CreateUserDto } from '../users/dto/create-user.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { JwtService } from '@nestjs/jwt';
import { RefreshToken } from './entities/refresh-token.entity.js';
import { EntityManager } from 'typeorm';
import crypto from 'node:crypto';
import { DataSource } from 'typeorm';
import { RefreshTokenDto } from './dto/refresh-token.dto.js';


@Injectable()
export class AuthService {
    constructor(
        private readonly usersService: UsersService,
        private readonly jwtService: JwtService,
        private readonly dataSource: DataSource,
    ){}
    
    async register(dto: CreateUserDto) {
        const user = await this.usersService.create(dto)

        return this.generateTokens(user.id, user.login, this.dataSource.manager)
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

    getProfile(id: number) {
        return this.usersService.findById(id)
    }


    async refresh(dto: RefreshTokenDto) {
        const tokenHash = crypto.createHash('sha256').update(dto.refresh_token).digest('hex');

        return await this.dataSource.transaction(async (entityManager) => {
            const foundHash = await entityManager
                .createQueryBuilder(RefreshToken, 'refreshToken')
                .innerJoinAndSelect('refreshToken.user', 'user')
                .setLock('pessimistic_write')
                .where('refreshToken.tokenHash = :tokenHash', { tokenHash })
                .getOne();

            if (!foundHash || foundHash.expiresAt < new Date()) {
                throw new UnauthorizedException('Token is invalid or expired');
            }

            await entityManager.delete(RefreshToken, { id: foundHash.id })
            return this.generateTokens(foundHash.user.id, foundHash.user.login, entityManager)
        })
    }



    private async saveRefreshToken(userId: number, entityManager: EntityManager) {
        const token = crypto.randomBytes(32).toString('base64url');
        const hash = crypto.createHash('sha256').update(token).digest('hex');
        const repository = entityManager.getRepository(RefreshToken);

        const refreshToken = repository.create({
            user: { id: userId },
            tokenHash: hash,
            expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) 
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
