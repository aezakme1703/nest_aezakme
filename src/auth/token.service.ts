import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class TokenService {
    constructor(
        private readonly jwtService: JwtService,
    ) {}

    generateAccessToken(userId: number, login: string): string {
        const payload = {
            sub: userId,
            login,
            tokenType: 'access',
        };

        return this.jwtService.sign(payload);
    }
}