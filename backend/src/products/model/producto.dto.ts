import { Transform } from 'class-transformer';
import {
  IsNotEmpty,
  IsString,
  Length,
  Matches,
  ValidateIf,
} from 'class-validator';

const LETTERS_AND_SPACES = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ ]+$/;
const PRODUCT_NAME = /^[A-Za-z0-9ÁÉÍÓÚÜÑáéíóúüñ ]+$/;

function trimString({ value }: { value: unknown }): unknown {
  return typeof value === 'string' ? value.trim() : value;
}

function isDefined(_object: unknown, value: unknown): boolean {
  return value !== undefined;
}

export class CreateProductDto {
  @Transform(trimString)
  @IsString({ message: 'La categoría debe ser texto.' })
  @IsNotEmpty({ message: 'La categoría es obligatoria.' })
  @Length(3, 40, {
    message: 'La categoría debe tener entre 3 y 40 caracteres.',
  })
  @Matches(LETTERS_AND_SPACES, {
    message: 'La categoría solo puede contener letras y espacios.',
  })
  readonly category!: string;

  @Transform(trimString)
  @IsString({ message: 'El nombre debe ser texto.' })
  @IsNotEmpty({ message: 'El nombre del producto es obligatorio.' })
  @Length(3, 80, {
    message: 'El nombre debe tener entre 3 y 80 caracteres.',
  })
  @Matches(PRODUCT_NAME, {
    message: 'El nombre solo puede contener letras, números y espacios.',
  })
  readonly name!: string;

  @Transform(trimString)
  @IsString({ message: 'La descripción debe ser texto.' })
  @IsNotEmpty({ message: 'La descripción es obligatoria.' })
  @Length(5, 200, {
    message: 'La descripción debe tener entre 5 y 200 caracteres.',
  })
  readonly description!: string;

  @Transform(trimString)
  @IsString({ message: 'La personalización debe ser texto.' })
  @IsNotEmpty({ message: 'La personalización es obligatoria.' })
  @Length(3, 200, {
    message: 'La personalización debe tener entre 3 y 200 caracteres.',
  })
  readonly customization!: string;
}

export class UpdateProductDto {
  @ValidateIf(isDefined)
  @Transform(trimString)
  @IsString({ message: 'La categoría debe ser texto.' })
  @IsNotEmpty({ message: 'La categoría es obligatoria.' })
  @Length(3, 40, {
    message: 'La categoría debe tener entre 3 y 40 caracteres.',
  })
  @Matches(LETTERS_AND_SPACES, {
    message: 'La categoría solo puede contener letras y espacios.',
  })
  readonly category?: string;

  @ValidateIf(isDefined)
  @Transform(trimString)
  @IsString({ message: 'El nombre debe ser texto.' })
  @IsNotEmpty({ message: 'El nombre del producto es obligatorio.' })
  @Length(3, 80, {
    message: 'El nombre debe tener entre 3 y 80 caracteres.',
  })
  @Matches(PRODUCT_NAME, {
    message: 'El nombre solo puede contener letras, números y espacios.',
  })
  readonly name?: string;

  @ValidateIf(isDefined)
  @Transform(trimString)
  @IsString({ message: 'La descripción debe ser texto.' })
  @IsNotEmpty({ message: 'La descripción es obligatoria.' })
  @Length(5, 200, {
    message: 'La descripción debe tener entre 5 y 200 caracteres.',
  })
  readonly description?: string;

  @ValidateIf(isDefined)
  @Transform(trimString)
  @IsString({ message: 'La personalización debe ser texto.' })
  @IsNotEmpty({ message: 'La personalización es obligatoria.' })
  @Length(3, 200, {
    message: 'La personalización debe tener entre 3 y 200 caracteres.',
  })
  readonly customization?: string;
}
