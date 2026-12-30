import { Body, Controller, Delete, Get, Patch, Query, Request, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import type { AuthenticatedRequest } from '../auth/interfaces/auth.interface.js';
import { UsersQueryDto } from './dto/users-query.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { UserResponseDto } from './dto/user-response.dto.js';
import { UsersListResponseDto } from './dto/users-list-response.dto.js';
import { ChangePasswordDto } from './dto/change-password.dto.js';

@ApiTags('users')
@ApiBearerAuth()
@Controller()
export class UsersController {
    constructor(
        private readonly usersService: UsersService,
    ) {}
    
    @UseGuards(JwtAuthGuard)
    @Get('profile/my')
    @ApiOperation({ summary: 'Get current user profile' })
    @ApiResponse({ status: 200, description: 'Current user profile retrieved successfully.', type: UserResponseDto})
    @ApiResponse({ status: 401, description: 'Unauthorized. Invalid or missing access token.' })
    @ApiResponse({ status: 404, description: 'User not found.' })
    getProfile(@Request() req: AuthenticatedRequest) {
        const id = req.user.id;
        return this.usersService.findById(id);
    }

    @UseGuards(JwtAuthGuard)
    @Delete('profile/my')
    @ApiOperation({ summary: 'Delete current user account' })
    @ApiResponse({ status: 200, description: 'User account deleted successfully.', type: 'string', example: 'User was deleted successfully'})
    @ApiResponse({ status: 401, description: 'Unauthorized. Invalid or missing access token.' })
    @ApiResponse({ status: 404, description: 'User not found.' })
    deleteUser(
        @Request() req: AuthenticatedRequest,
    ) {
        const id = req.user.id;
        return this.usersService.deleteUser(id);
    }

    @UseGuards(JwtAuthGuard)
    @Patch('profile/update')
    @ApiOperation({ summary: 'Update current user profile' })
    @ApiResponse({ status: 200, description: 'User profile updated successfully.', type: UserResponseDto})
    @ApiResponse({ status: 400, description: 'Bad Request. Validation failed.' })
    @ApiResponse({ status: 401, description: 'Unauthorized. Invalid or missing access token.' })
    @ApiResponse({ status: 404, description: 'User not found.' })
    @ApiResponse({ status: 409, description: 'Login or email is already in use' })
    updateUser(
        @Request() req: AuthenticatedRequest,
        @Body() dto: UpdateUserDto
    ) {
        const id = req.user.id;
        return this.usersService.updateUser(id, dto);
    }

    @UseGuards(JwtAuthGuard)
    @Patch('profile/change-password')
    @ApiOperation({ summary: 'Change current user password' })
    @ApiResponse({ status: 200, description: 'User password changed successfully.', type: 'string', example: 'Password changed successfully' })
    @ApiResponse({ status: 400, description: 'Bad Request. Validation failed.' })
    @ApiResponse({ status: 401, description: 'Unauthorized. Invalid or missing access token.' })
    @ApiResponse({ status: 404, description: 'User not found.' })
    @ApiResponse({ status: 409, description: 'Login or email is already in use' })
    changePassword(
        @Request() req: AuthenticatedRequest,
        @Body() dto: ChangePasswordDto
    ) {
        const id = req.user.id;
        return this.usersService.changePassword(id, dto);
    }

    @UseGuards(JwtAuthGuard)
    @Get('users')
    @ApiOperation({ summary: 'Search or retrieve a list of users' })
    @ApiResponse({ status: 200, description: 'List of users retrieved successfully.', type: UsersListResponseDto })
    @ApiResponse({ status: 400, description: 'Bad Request. Invalid query parameters.' })
    @ApiResponse({ status: 401, description: 'Unauthorized. Invalid or missing access token.' })
    getUsers(@Query() dto: UsersQueryDto) {
        return this.usersService.findUser(dto);
    }



}
