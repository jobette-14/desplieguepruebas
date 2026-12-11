import type { MigrationInterface, QueryRunner } from 'typeorm';

const INITIAL_PRODUCTS = [
  {
    id: '9d71939d-38ab-40b6-8c78-4986c71f6e0b',
    category: 'Bizcochos',
    name: 'Bizcocho personalizado',
    description: 'Elaborado para cumpleaños y celebraciones.',
    customization: 'Diseño, tamaño y decoración.',
  },
  {
    id: 'df59e1df-5b08-4635-8ef7-cf28b59497da',
    category: 'Bizcochos',
    name: 'Bizcocho tradicional',
    description: 'Preparado con diferentes sabores.',
    customization: 'Selección de sabor.',
  },
  {
    id: '1fef2998-9c88-4bc6-a034-1a063b578726',
    category: 'Postres',
    name: 'Postres artesanales',
    description: 'Opciones dulces para diferentes ocasiones.',
    customization: 'Variedad de sabores.',
  },
  {
    id: 'a6236f88-23c1-477b-93cc-6f82aa18537b',
    category: 'Decoraciones',
    name: 'Decoraciones especiales',
    description: 'Detalles para complementar celebraciones.',
    customization: 'Diseños personalizados.',
  },
] as const;

export class CreateProductsTable1796961040651 implements MigrationInterface {
  name = 'CreateProductsTable1796961040651';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "products" (
        "id" uuid NOT NULL,
        "category" character varying(40) NOT NULL,
        "name" character varying(80) NOT NULL,
        "description" character varying(200) NOT NULL,
        "customization" character varying(200) NOT NULL,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "PK_products_id" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE INDEX "IDX_products_created_at"
      ON "products" ("created_at")
    `);

    for (const [index, product] of INITIAL_PRODUCTS.entries()) {
      await queryRunner.query(
        `
          INSERT INTO "products"
            ("id", "category", "name", "description", "customization", "created_at")
          VALUES ($1, $2, $3, $4, $5, now() + make_interval(secs => $6))
          ON CONFLICT ("id") DO NOTHING
        `,
        [
          product.id,
          product.category,
          product.name,
          product.description,
          product.customization,
          index,
        ],
      );
    }
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP INDEX "IDX_products_created_at"');
    await queryRunner.query('DROP TABLE "products"');
  }
}
