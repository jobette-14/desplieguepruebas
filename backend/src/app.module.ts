import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { buildRuntimeDataSourceOptions } from './database/database.config.js';
import { ProductoModule } from './products/producto.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, cache: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        ...buildRuntimeDataSourceOptions(
          configService.get<string>('DATABASE_URL'),
        ),
        retryAttempts: 3,
        retryDelay: 1_000,
        verboseRetryLog: true,
      }),
    }),
    ProductoModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
