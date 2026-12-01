import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service.js';
import { DataSource } from 'typeorm';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService,
    private readonly dataSource: DataSource
  ) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }
  @Get('sleep')
  async testSleep() {
    // Задержка на 5 секунд
    await this.dataSource.query('SELECT pg_sleep($1)', [5]);
    return 'успели'
  }
}
