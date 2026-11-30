import { Body, Controller, Get, Post } from '@nestjs/common';
import { UsersService } from './users.service.js';
import { CreateUserDto } from './dto/create-user.dto.js';

@Controller()
export class UsersController {
    constructor(private readonly usersService: UsersService){}

    @Get('all')
    findAll(){
        return this.usersService.findAll()
    }

    @Post('sign-up')
    create(@Body() dto: CreateUserDto){
        console.log(dto);
        return this.usersService.create(dto)
    }
}
