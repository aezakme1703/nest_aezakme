import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { UsersModule } from './users/users.module.js';
import { AuthModule } from './auth/auth.module.js';
import jwtConfig from './config/jwt.config.js';
import databaseConfig from './config/database.config.js';
import appConfig from './config/app.config.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [jwtConfig, databaseConfig, appConfig]
    }),
    TypeOrmModule.forRootAsync({
        imports:[ConfigModule],
        inject: [ConfigService],
        useFactory: (configService: ConfigService) => ({
          type: 'postgres',
          host: configService.getOrThrow<string>('database.host'),
          port: configService.getOrThrow<number>('database.port'),
          username: configService.getOrThrow<string>('database.username'),
          password: configService.getOrThrow<string>('database.password'),
          database: configService.getOrThrow<string>('database.database'),
          entities: [],
          synchronize: false,
          autoLoadEntities: true,
          migrations: ['src/migrations/**/*{.js,.ts}'],
          migrationsRun: true,
          extra: {
            statement_timeout: configService.getOrThrow('database.statementTimeout'),
            idle_in_transaction_session_timeout: configService.getOrThrow('database.idleInTransactionSessionTimeout')
          }
        }),
      }),
    UsersModule,
    AuthModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
