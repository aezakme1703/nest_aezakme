import { Body, Controller, Get, Post, Request, UseGuards } from '@nestjs/common';
import { CreateUserDto } from '../users/dto/create-user.dto.js';
import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';
import { RefreshTokenDto } from './dto/refresh-token.dto.js';

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService){}

    @Get('test')
    test() {
        return this.authService.testStatementTimeout()
    }
    

    @Post('register')
    register(@Body() dto: CreateUserDto) {
        return this.authService.register(dto)
    }

    @Post('login')
    login(@Body() dto: LoginDto) {
        return this.authService.login(dto)
    }
    @Post('logout')
    logout(@Body() dto: RefreshTokenDto) {
        return this.authService.logout(dto)
    }

    @UseGuards(JwtAuthGuard)
    @Get('profile')
    getProfile(@Request() req: any) {
        const id = req.user.id
        return this.authService.getProfile(id)
    }

    @Post('refresh')
    refreshToken(@Body() dto: RefreshTokenDto) {
        return this.authService.refresh(dto)
    }
}
