import { Body, Controller, Delete, Get, Patch, Post, Query, Request, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import type { AuthenticatedRequest } from '../auth/interfaces/auth.interface.js';
import { UsersQueryDto } from './dto/users-query.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';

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

    @UseGuards(JwtAuthGuard)
    @Patch('profile/update')
    updateUser(
        @Request() req: AuthenticatedRequest,
        @Body() dto: UpdateUserDto
    ) {
        const id = req.user.id
        return this.usersService.updateUser(id, dto)
    }


    @UseGuards(JwtAuthGuard)
    @Delete('profile/my')
    deleteUser(
        @Request() req: AuthenticatedRequest,
    ) {
        const id = req.user.id
        return this.usersService.deleteUser(id)
    }

}
