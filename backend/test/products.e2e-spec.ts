import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import request from 'supertest';
import { App } from 'supertest/types.js';
import type { Repository } from 'typeorm';
import { configureApp } from './../src/app.setup.js';
import { ProductoController } from './../src/products/controller/producto.controller.js';
import { ProductEntity } from './../src/products/model/product.entity.js';
import { ProductoService } from './../src/products/service/producto.service.js';

const VALID_PRODUCT = {
  category: 'Postres',
  name: 'Tarta de frutas',
  description: 'Tarta fresca con frutas de temporada.',
  customization: 'Selección de frutas y tamaño.',
};

const SEED_PRODUCTS: ProductEntity[] = [
  {
    id: '9d71939d-38ab-40b6-8c78-4986c71f6e0b',
    category: 'Bizcochos',
    name: 'Bizcocho personalizado',
    description: 'Elaborado para cumpleaños y celebraciones.',
    customization: 'Diseño, tamaño y decoración.',
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
  },
  {
    id: 'df59e1df-5b08-4635-8ef7-cf28b59497da',
    category: 'Bizcochos',
    name: 'Bizcocho tradicional',
    description: 'Preparado con diferentes sabores.',
    customization: 'Selección de sabor.',
    createdAt: new Date('2026-01-01T00:00:01.000Z'),
  },
  {
    id: '1fef2998-9c88-4bc6-a034-1a063b578726',
    category: 'Postres',
    name: 'Postres artesanales',
    description: 'Opciones dulces para diferentes ocasiones.',
    customization: 'Variedad de sabores.',
    createdAt: new Date('2026-01-01T00:00:02.000Z'),
  },
  {
    id: 'a6236f88-23c1-477b-93cc-6f82aa18537b',
    category: 'Decoraciones',
    name: 'Decoraciones especiales',
    description: 'Detalles para complementar celebraciones.',
    customization: 'Diseños personalizados.',
    createdAt: new Date('2026-01-01T00:00:03.000Z'),
  },
];

const PRODUCT_ID = SEED_PRODUCTS[0]?.id as string;
const MISSING_PRODUCT_ID = '00000000-0000-4000-8000-000000000000';
const INVALID_PRODUCT_ID = 'no-es-un-uuid';

function createInMemoryRepository(): Repository<ProductEntity> {
  const rows = structuredClone(SEED_PRODUCTS);

  return {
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
}

describe('ProductoController (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [ProductoController],
      providers: [
        ProductoService,
        {
          provide: getRepositoryToken(ProductEntity),
          useValue: createInMemoryRepository(),
        },
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('GET /products responds 200 with the catalog as JSON', async () => {
    const response = await request(app.getHttpServer())
      .get('/products')
      .expect(200)
      .expect('Content-Type', /json/);

    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body).toHaveLength(4);
    expect(response.body[0]).not.toHaveProperty('createdAt');
  });

  it('POST /products responds 201 and adds the product to the catalog', async () => {
    const created = await request(app.getHttpServer())
      .post('/products')
      .set('Origin', 'http://localhost:5173')
      .send(VALID_PRODUCT)
      .expect(201)
      .expect('Content-Type', /json/);

    expect(created.body).toMatchObject(VALID_PRODUCT);
    expect(created.body.id).toEqual(expect.any(String));
    expect(created.body).not.toHaveProperty('createdAt');
    expect(created.headers['access-control-allow-origin']).toBe(
      'http://localhost:5173',
    );

    const catalog = await request(app.getHttpServer())
      .get('/products')
      .expect(200);

    expect(catalog.body).toHaveLength(5);
    expect(catalog.body).toContainEqual(created.body);
  });

  it('POST /products trims strings before storing them', async () => {
    const response = await request(app.getHttpServer())
      .post('/products')
      .send({
        ...VALID_PRODUCT,
        category: '  Postres  ',
        name: '  Tarta de frutas  ',
      })
      .expect(201);

    expect(response.body).toMatchObject({
      category: 'Postres',
      name: 'Tarta de frutas',
    });
  });

  it('POST /products responds 400 for invalid or incomplete data', async () => {
    const response = await request(app.getHttpServer())
      .post('/products')
      .send({ category: 'Postres', name: 'X' })
      .expect(400);

    expect(response.body.statusCode).toBe(400);
    expect(response.body.message).toEqual(expect.any(Array));
  });

  it('POST /products responds 400 for unknown properties', async () => {
    await request(app.getHttpServer())
      .post('/products')
      .send({ ...VALID_PRODUCT, price: 10 })
      .expect(400);
  });

  it('PUT /products/:id responds 200 and replaces all fields', async () => {
    const replacement = {
      category: 'Postres',
      name: 'Bizcocho actualizado',
      description: 'Bizcocho actualizado para la prueba.',
      customization: 'Decoración actualizada.',
    };

    const response = await request(app.getHttpServer())
      .put(`/products/${PRODUCT_ID}`)
      .send(replacement)
      .expect(200)
      .expect('Content-Type', /json/);

    expect(response.body).toEqual({ id: PRODUCT_ID, ...replacement });

    const catalog = await request(app.getHttpServer())
      .get('/products')
      .expect(200);

    expect(catalog.body).toContainEqual(response.body);
  });

  it('PUT /products/:id responds 400 for invalid data and 404 when missing', async () => {
    const replacement = {
      category: 'Postres',
      name: 'Bizcocho actualizado',
      description: 'Bizcocho actualizado para la prueba.',
      customization: 'Decoración actualizada.',
    };

    await request(app.getHttpServer())
      .put(`/products/${PRODUCT_ID}`)
      .send({ category: 'Postres' })
      .expect(400);

    await request(app.getHttpServer())
      .put(`/products/${PRODUCT_ID}`)
      .send({ ...replacement, price: 10 })
      .expect(400);

    await request(app.getHttpServer())
      .put(`/products/${MISSING_PRODUCT_ID}`)
      .send(replacement)
      .expect(404);
  });

  it('PATCH /products/:id responds 200 and updates only provided fields', async () => {
    const response = await request(app.getHttpServer())
      .patch(`/products/${PRODUCT_ID}`)
      .send({ name: 'Bizcocho parcial' })
      .expect(200)
      .expect('Content-Type', /json/);

    expect(response.body).toMatchObject({
      id: PRODUCT_ID,
      category: 'Bizcochos',
      name: 'Bizcocho parcial',
      description: 'Elaborado para cumpleaños y celebraciones.',
      customization: 'Diseño, tamaño y decoración.',
    });
  });

  it('PATCH /products/:id responds 400 for an empty, null or unknown body', async () => {
    await request(app.getHttpServer())
      .patch(`/products/${PRODUCT_ID}`)
      .send({})
      .expect(400);

    await request(app.getHttpServer())
      .patch(`/products/${PRODUCT_ID}`)
      .send({ name: null })
      .expect(400);

    await request(app.getHttpServer())
      .patch(`/products/${PRODUCT_ID}`)
      .send({ price: 10 })
      .expect(400);
  });

  it('PATCH /products/:id responds 404 when the product is missing', async () => {
    await request(app.getHttpServer())
      .patch(`/products/${MISSING_PRODUCT_ID}`)
      .send({ name: 'Bizcocho parcial' })
      .expect(404);
  });

  it('DELETE /products/:id responds 200 with a message, removes the product and then 404', async () => {
    const response = await request(app.getHttpServer())
      .delete(`/products/${PRODUCT_ID}`)
      .expect(200)
      .expect('Content-Type', /json/);

    expect(response.body).toEqual({
      mensaje: `Producto ${PRODUCT_ID} eliminado`,
    });

    const catalog = await request(app.getHttpServer())
      .get('/products')
      .expect(200);

    expect(
      catalog.body.some(
        (product: { id: string }) => product.id === PRODUCT_ID,
      ),
    ).toBe(false);

    await request(app.getHttpServer())
      .delete(`/products/${PRODUCT_ID}`)
      .expect(404);
  });

  it('DELETE /products/:id responds 400 for an invalid UUID', async () => {
    await request(app.getHttpServer())
      .delete(`/products/${INVALID_PRODUCT_ID}`)
      .expect(400);
  });

  it('CORS preflight allows the new HTTP methods', async () => {
    const response = await request(app.getHttpServer())
      .options(`/products/${PRODUCT_ID}`)
      .set('Origin', 'http://localhost:5173')
      .set('Access-Control-Request-Method', 'DELETE')
      .expect(204);

    expect(response.headers['access-control-allow-origin']).toBe(
      'http://localhost:5173',
    );
    expect(response.headers['access-control-allow-methods']).toContain('DELETE');
  });
});
