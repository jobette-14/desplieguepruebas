import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
} from '@nestjs/common';
import { CreateProductDto, UpdateProductDto } from '../model/producto.dto.js';
import { RUTA_PRODUCTOS } from '../routes/producto.route.js';
import { ProductoService } from '../service/producto.service.js';

const CAMPOS_OBLIGATORIOS =
  'La categoría, el nombre, la descripción y la personalización son obligatorios.';

function tieneCamposObligatorios(dto: CreateProductDto): boolean {
  return [dto.category, dto.name, dto.description, dto.customization].every(
    (value) => typeof value === 'string' && value.length > 0,
  );
}

function sinCambios(dto: UpdateProductDto): boolean {
  return !Object.values(dto).some((value) => value !== undefined);
}

@Controller(RUTA_PRODUCTOS)
export class ProductoController {
  constructor(private readonly productoService: ProductoService) {}

  // GET /products -> 200 OK
  @Get()
  obtenerTodos() {
    return this.productoService.obtenerTodos();
  }

  // POST /products -> 201 Created
  @Post()
  crear(@Body() dto: CreateProductDto) {
    if (!tieneCamposObligatorios(dto)) {
      throw new BadRequestException(CAMPOS_OBLIGATORIOS);
    }

    return this.productoService.crear(dto);
  }

  // PUT /products/:id -> reemplazo total
  @Put(':id')
  async reemplazar(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CreateProductDto,
  ) {
    if (!tieneCamposObligatorios(dto)) {
      throw new BadRequestException(CAMPOS_OBLIGATORIOS);
    }

    const producto = await this.productoService.actualizar(id, dto);

    if (producto === null) {
      throw new NotFoundException('No existe el producto ' + id);
    }

    return producto;
  }

  // PATCH /products/:id -> actualización parcial
  @Patch(':id')
  async modificar(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateProductDto,
  ) {
    if (sinCambios(dto)) {
      throw new BadRequestException(
        'Envía al menos un campo para actualizar.',
      );
    }

    const producto = await this.productoService.actualizarParcial(id, dto);

    if (producto === null) {
      throw new NotFoundException('No existe el producto ' + id);
    }

    return producto;
  }

  // DELETE /products/:id -> 200 OK
  @Delete(':id')
  async eliminar(@Param('id', ParseUUIDPipe) id: string) {
    const eliminado = await this.productoService.eliminar(id);

    if (!eliminado) {
      throw new NotFoundException('No existe el producto ' + id);
    }

    return { mensaje: 'Producto ' + id + ' eliminado' };
  }
}
