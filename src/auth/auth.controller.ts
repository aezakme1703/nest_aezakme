import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { CreateUserDto } from '../users/dto/create-user.dto.js';
import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';
import { RefreshTokenDto } from './dto/refresh-token.dto.js';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AuthResponseDto } from './dto/auth-response.dto.js';

@ApiTags('auth')
@Controller()
export class AuthController {
    constructor(private readonly authService: AuthService) {}

    @Post('register')
    @ApiOperation({ summary: 'Register a new user' })
    @ApiResponse({
        status: 201,
        description: 'The user has been successfully registered.',
        type: AuthResponseDto,
    })
    @ApiResponse({ status: 400, description: 'Validation failed (invalid input data).' })
    @ApiResponse({ status: 409, description: 'User with this email or login already exists.' })
    register(@Body() dto: CreateUserDto) {
        return this.authService.register(dto);
    }

    @Post('login')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({ summary: 'Authenticate user and return access/refresh tokens' })
    @ApiResponse({
        status: 200,
        description: 'User successfully logged in.',
        type: AuthResponseDto,
    })
    @ApiResponse({ status: 400, description: 'Validation failed (invalid input data).' })
    @ApiResponse({ status: 401, description: 'Invalid email or password.' })
    login(@Body() dto: LoginDto) {
        return this.authService.login(dto);
    }

    @Post('logout')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({ summary: 'Logout user and invalidate refresh token' })
    @ApiResponse({ status: 200, description: 'User successfully logged out.', type: String })
    @ApiResponse({ status: 400, description: 'Refresh token was not provided or has invalid format.' })
    @ApiResponse({ status: 401, description: 'Invalid or expired refresh token.' })
    logout(@Body() dto: RefreshTokenDto) {
        return this.authService.logout(dto);
    }

    @Post('refresh')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({ summary: 'Refresh access token using a valid refresh token' })
    @ApiResponse({
        status: 200,
        description: 'Tokens successfully refreshed.',
        type: AuthResponseDto,
    })
    @ApiResponse({ status: 400, description: 'Refresh token was not provided or has invalid format.' })
    @ApiResponse({ status: 401, description: 'Invalid or expired refresh token.' })
    refreshToken(@Body() dto: RefreshTokenDto) {
        return this.authService.refresh(dto);
    }
}
