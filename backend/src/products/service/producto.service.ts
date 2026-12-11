import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateProductDto, UpdateProductDto } from '../model/producto.dto.js';
import { ProductEntity } from '../model/product.entity.js';
import type { Product } from '../model/product.interface.js';

function toProduct(entity: ProductEntity): Product {
  return {
    id: entity.id,
    category: entity.category,
    name: entity.name,
    description: entity.description,
    customization: entity.customization,
  };
}

function definedFields(dto: UpdateProductDto): Partial<UpdateProductDto> {
  return Object.fromEntries(
    Object.entries(dto).filter(([, value]) => value !== undefined),
  ) as Partial<UpdateProductDto>;
}

@Injectable()
export class ProductoService {
  constructor(
    @InjectRepository(ProductEntity)
    private readonly productsRepository: Repository<ProductEntity>,
  ) {}

  async obtenerTodos(): Promise<Product[]> {
    const products = await this.productsRepository.find({
      order: { createdAt: 'ASC', id: 'ASC' },
    });

    return products.map(toProduct);
  }

  async crear(dto: CreateProductDto): Promise<Product> {
    const product = this.productsRepository.create({
      id: randomUUID(),
      category: dto.category,
      name: dto.name,
      description: dto.description,
      customization: dto.customization,
    });

    const savedProduct = await this.productsRepository.save(product);

    return toProduct(savedProduct);
  }

  async actualizar(id: string, dto: CreateProductDto): Promise<Product | null> {
    const product = await this.productsRepository.findOneBy({ id });

    if (!product) {
      return null;
    }

    product.category = dto.category;
    product.name = dto.name;
    product.description = dto.description;
    product.customization = dto.customization;

    const savedProduct = await this.productsRepository.save(product);

    return toProduct(savedProduct);
  }

  async actualizarParcial(
    id: string,
    dto: UpdateProductDto,
  ): Promise<Product | null> {
    const product = await this.productsRepository.findOneBy({ id });

    if (!product) {
      return null;
    }

    Object.assign(product, definedFields(dto));

    const savedProduct = await this.productsRepository.save(product);

    return toProduct(savedProduct);
  }

  async eliminar(id: string): Promise<boolean> {
    const result = await this.productsRepository.delete(id);

    return Boolean(result.affected);
  }
}
