import type { Repository } from 'typeorm';
import { CreateProductDto } from '../model/producto.dto.js';
import { ProductEntity } from '../model/product.entity.js';
import { ProductoService } from './producto.service.js';

function createProductEntity(
  overrides: Partial<ProductEntity> = {},
): ProductEntity {
  return {
    id: '9d71939d-38ab-40b6-8c78-4986c71f6e0b',
    category: 'Bizcochos',
    name: 'Bizcocho personalizado',
    description: 'Elaborado para cumpleaños y celebraciones.',
    customization: 'Diseño, tamaño y decoración.',
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    ...overrides,
  };
}

function createRepository(seed: ProductEntity[] = []) {
  const rows = structuredClone(seed);

  const repository = {
    find: vi.fn(async () => structuredClone(rows)),
    findOneBy: vi.fn(async ({ id }: { id: string }) => {
      const row = rows.find((product) => product.id === id);

      return row ? structuredClone(row) : null;
    }),
    create: vi.fn(
      (input: Partial<ProductEntity>) =>
        ({
          ...input,
          createdAt: new Date('2026-01-02T00:00:00.000Z'),
        }) as ProductEntity,
    ),
    save: vi.fn(async (product: ProductEntity) => {
      const index = rows.findIndex((row) => row.id === product.id);

      if (index >= 0) {
        rows[index] = structuredClone(product);
      } else {
        rows.push(structuredClone(product));
      }

      return product;
    }),
    delete: vi.fn(async (id: string) => {
      const index = rows.findIndex((row) => row.id === id);

      if (index < 0) {
        return { affected: 0 };
      }

      rows.splice(index, 1);

      return { affected: 1 };
    }),
  } as unknown as Repository<ProductEntity>;

  return { repository, rows };
}

const VALID_PRODUCT = {
  category: 'Postres',
  name: 'Tarta de frutas',
  description: 'Tarta fresca con frutas de temporada.',
  customization: 'Selección de frutas y tamaño.',
} satisfies CreateProductDto;

const PRODUCT_ID = '9d71939d-38ab-40b6-8c78-4986c71f6e0b';
const MISSING_PRODUCT_ID = '00000000-0000-4000-8000-000000000000';

describe('ProductoService', () => {
  it('returns the persisted catalog without internal columns', async () => {
    const { repository } = createRepository([
      createProductEntity(),
      createProductEntity({
        id: '1fef2998-9c88-4bc6-a034-1a063b578726',
        category: 'Postres',
        name: 'Postres artesanales',
      }),
    ]);
    const service = new ProductoService(repository);

    const products = await service.obtenerTodos();

    expect(products).toHaveLength(2);
    expect(products[0]).toMatchObject({
      category: 'Bizcochos',
      name: 'Bizcocho personalizado',
    });
    expect(products[0]).not.toHaveProperty('createdAt');
  });

  it('persists a product and returns it with a generated UUID', async () => {
    const { repository, rows } = createRepository();
    const service = new ProductoService(repository);

    const created = await service.crear(VALID_PRODUCT);

    expect(created.id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
    );
    expect(created).toEqual(Object.assign({ id: created.id }, VALID_PRODUCT));
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject(VALID_PRODUCT);
    await expect(service.obtenerTodos()).resolves.toContainEqual(created);
  });

  it('returns fresh copies so callers cannot mutate the stored catalog', async () => {
    const { repository } = createRepository([createProductEntity()]);
    const service = new ProductoService(repository);

    const catalog = await service.obtenerTodos();
    catalog.pop();

    await expect(service.obtenerTodos()).resolves.toHaveLength(1);
  });

  it('replaces all fields of an existing product', async () => {
    const { repository, rows } = createRepository([createProductEntity()]);
    const service = new ProductoService(repository);

    const updated = await service.actualizar(PRODUCT_ID, VALID_PRODUCT);

    expect(updated).toEqual({ id: PRODUCT_ID, ...VALID_PRODUCT });
    expect(rows[0]).toMatchObject(VALID_PRODUCT);
    expect(rows[0]?.createdAt).toEqual(new Date('2026-01-01T00:00:00.000Z'));
  });

  it('updates only the fields provided in a partial update', async () => {
    const { repository } = createRepository([createProductEntity()]);
    const service = new ProductoService(repository);

    const updated = await service.actualizarParcial(PRODUCT_ID, {
      name: 'Bizcocho parcial',
    });

    expect(updated).toEqual({
      id: PRODUCT_ID,
      category: 'Bizcochos',
      name: 'Bizcocho parcial',
      description: 'Elaborado para cumpleaños y celebraciones.',
      customization: 'Diseño, tamaño y decoración.',
    });
  });

  it('returns null when updating or patching a missing product', async () => {
    const { repository } = createRepository();
    const service = new ProductoService(repository);

    await expect(
      service.actualizar(MISSING_PRODUCT_ID, VALID_PRODUCT),
    ).resolves.toBeNull();
    await expect(
      service.actualizarParcial(MISSING_PRODUCT_ID, {
        name: 'Bizcocho nuevo',
      }),
    ).resolves.toBeNull();
  });

  it('removes a product and reports missing products', async () => {
    const { repository, rows } = createRepository([createProductEntity()]);
    const service = new ProductoService(repository);

    await expect(service.eliminar(PRODUCT_ID)).resolves.toBe(true);
    expect(rows).toHaveLength(0);
    await expect(service.eliminar(PRODUCT_ID)).resolves.toBe(false);
  });
});
