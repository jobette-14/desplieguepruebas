-- ============================================================
-- Rosato Repostería · esquema completo para PostgreSQL / Neon
-- ============================================================
-- Ejecuta este script en el SQL Editor de Neon sobre la base
-- que vas a usar en DATABASE_URL y DATABASE_URL_UNPOOLED.
--
-- Si la base todavía no existe, créala primero por separado
-- (no dentro de este bloque) y luego selecciónala en el editor:
--
--   CREATE DATABASE "rosato";
--
-- El script es idempotente: si las tablas ya existen, no borra
-- datos ni vuelve a insertar la semilla. Para recrear la base
-- desde cero, descomenta las dos líneas DROP indicadas abajo.
-- ============================================================

BEGIN;

-- Limpieza opcional. ¡Borra los productos y el historial!
-- DROP TABLE IF EXISTS "products" CASCADE;
-- DROP TABLE IF EXISTS "migrations" CASCADE;

-- 1. Catálogo de productos
CREATE TABLE IF NOT EXISTS "products" (
  "id" uuid NOT NULL,
  "category" character varying(40) NOT NULL,
  "name" character varying(80) NOT NULL,
  "description" character varying(200) NOT NULL,
  "customization" character varying(200) NOT NULL,
  "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  CONSTRAINT "PK_products_id" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "IDX_products_created_at"
  ON "products" ("created_at");

-- 2. Productos iniciales (los mismos de la migración)
INSERT INTO "products"
  ("id", "category", "name", "description", "customization", "created_at")
VALUES
  (
    '9d71939d-38ab-40b6-8c78-4986c71f6e0b',
    'Bizcochos',
    'Bizcocho personalizado',
    'Elaborado para cumpleaños y celebraciones.',
    'Diseño, tamaño y decoración.',
    now()
  ),
  (
    'df59e1df-5b08-4635-8ef7-cf28b59497da',
    'Bizcochos',
    'Bizcocho tradicional',
    'Preparado con diferentes sabores.',
    'Selección de sabor.',
    now() + interval '1 second'
  ),
  (
    '1fef2998-9c88-4bc6-a034-1a063b578726',
    'Postres',
    'Postres artesanales',
    'Opciones dulces para diferentes ocasiones.',
    'Variedad de sabores.',
    now() + interval '2 seconds'
  ),
  (
    'a6236f88-23c1-477b-93cc-6f82aa18537b',
    'Decoraciones',
    'Decoraciones especiales',
    'Detalles para complementar celebraciones.',
    'Diseños personalizados.',
    now() + interval '3 seconds'
  )
ON CONFLICT ("id") DO NOTHING;

-- 3. Historial de migraciones de TypeORM
-- Se registra la migración inicial para que el backend no intente
-- crear de nuevo una tabla que este script ya creó.
CREATE TABLE IF NOT EXISTS "migrations" (
  "id" SERIAL NOT NULL,
  "timestamp" bigint NOT NULL,
  "name" character varying NOT NULL,
  CONSTRAINT "PK_8c82d7f526340ab734260ea46be" PRIMARY KEY ("id")
);

INSERT INTO "migrations" ("timestamp", "name")
SELECT 1796961040651, 'CreateProductsTable1796961040651'
WHERE NOT EXISTS (
  SELECT 1
  FROM "migrations"
  WHERE "name" = 'CreateProductsTable1796961040651'
);

COMMIT;

-- Verificación opcional:
-- SELECT count(*) AS productos FROM "products"; -- 4 en una base nueva
-- SELECT "id", "timestamp", "name" FROM "migrations";
