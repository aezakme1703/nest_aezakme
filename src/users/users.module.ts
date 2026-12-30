import { Module } from '@nestjs/common';
import { UsersService } from './users.service.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/users.entity.js';
import { UsersController } from './users.controller.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { PasswordService } from '../common/services/password.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([User])],
  providers: [UsersService, JwtAuthGuard, PasswordService],
  controllers: [UsersController],
  exports: [UsersService]
})
export class UsersModule {}
