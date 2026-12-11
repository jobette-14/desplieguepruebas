import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductoController } from './controller/producto.controller.js';
import { ProductEntity } from './model/product.entity.js';
import { ProductoService } from './service/producto.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([ProductEntity])],
  controllers: [ProductoController],
  providers: [ProductoService],
})
export class ProductoModule {}
