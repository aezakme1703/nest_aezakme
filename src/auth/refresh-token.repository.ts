import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, EntityManager } from 'typeorm';
import { RefreshToken } from './entities/refresh-token.entity.js';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'node:crypto';

@Injectable()
export class RefreshTokenRepository {
    constructor(
        @InjectRepository(RefreshToken)
        private readonly repository: Repository<RefreshToken>,
        private readonly configService: ConfigService,
    ) {}

    async findByHash(
        tokenHash: string,
        entityManager: EntityManager,
    ) {
        return entityManager
            .getRepository(RefreshToken)
            .createQueryBuilder('refreshToken')
            .innerJoinAndSelect('refreshToken.user', 'user')
            .withDeleted()
            .setLock('pessimistic_write')
            .where('refreshToken.tokenHash = :tokenHash', { tokenHash })
            .getOne();
    }

    async deleteById(id: number, entityManager: EntityManager) {
        await entityManager
            .getRepository(RefreshToken)
            .delete({ id });
    }

    async deleteByHash(tokenHash: string) {
        await this.repository.delete({ tokenHash });
    }

    async save(userId: number, entityManager: EntityManager) {
        const token = crypto.randomBytes(32).toString('base64url');

        const hash = crypto
            .createHash('sha256')
            .update(token)
            .digest('hex');

        const refreshExpiresIn = this.configService
            .getOrThrow<number>('jwt.refreshExpiresInMs');

        const refreshToken = this.repository.create({
            user: { id: userId },
            tokenHash: hash,
            expiresAt: new Date(Date.now() + refreshExpiresIn),
        });

        await entityManager.save(RefreshToken, refreshToken);

        return token;
    }
}