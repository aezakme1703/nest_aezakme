import { Body, Controller, Get, Post, Query, Request, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import type { AuthenticatedRequest } from '../auth/interfaces/auth.interface.js';
import { UsersQueryDto } from './dto/users-query.dto.js';

@Controller()
export class UsersController {
    constructor(
        private readonly usersService: UsersService,
    ){}
    
    @UseGuards(JwtAuthGuard)
    @Get('profile/my')
    getProfile(@Request() req: AuthenticatedRequest) {
        const id = req.user.id
        return this.usersService.findById(id)
    }

    @UseGuards(JwtAuthGuard)
    @Get('users')
    getUsers(@Query() dto: UsersQueryDto) {
        return this.usersService.findUser(dto)
    }
}
