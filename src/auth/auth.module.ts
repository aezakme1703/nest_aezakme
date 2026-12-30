import { Module } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { AuthController } from './auth.controller.js';
import { UsersModule } from '../users/users.module.js';
import { JwtModule } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { JwtAuthGuard } from './jwt-auth.guard.js';
import { JwtStrategy } from './jwt.strategy.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RefreshToken } from './entities/refresh-token.entity.js';
import { RefreshTokenRepository } from './refresh-token.repository.js';
import { TokenService } from './token.service.js';
import { PasswordService } from '../common/services/password.service.js';

@Module({
    imports: [
        UsersModule,
        JwtModule.registerAsync({
            inject: [ConfigService],

            useFactory:(configService: ConfigService) => ({
                secret: configService.getOrThrow('jwt.secret'),
                signOptions: { expiresIn: configService.getOrThrow('jwt.accessExpiresIn') }
            })
        }),
        TypeOrmModule.forFeature([RefreshToken])
    ],
    controllers: [AuthController],

    providers: [
        AuthService,
        JwtStrategy,
        JwtAuthGuard,
        TokenService,
        RefreshTokenRepository,
        PasswordService
    ],
    exports: [AuthService]
})
export class AuthModule {}
