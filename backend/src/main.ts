import 'dotenv/config';
import { Logger } from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { configureApp } from './app.setup.js';
import {
  getDatabaseErrorMessage,
  resolveRuntimeDatabaseUrl,
} from './database/database.config.js';
import { runMigrations } from './database/migrate.js';

const logger = new Logger('Bootstrap');

async function bootstrap(): Promise<void> {
  try {
    await runMigrations();
  } catch (error) {
    logger.error(getDatabaseErrorMessage(error));
    process.exitCode = 1;
    return;
  }

  let app: INestApplication;

  try {
    app = await NestFactory.create(AppModule);
  } catch (error) {
    logger.error(getDatabaseErrorMessage(error));
    process.exitCode = 1;
    return;
  }

  const port = process.env.PORT ?? 3000;

  configureApp(app);

  await app.listen(port);

  const target = new URL(resolveRuntimeDatabaseUrl());

  logger.log(`API disponible en http://localhost:${port}.`);
  logger.log(`Catálogo: http://localhost:${port}/products.`);
  logger.log(`Base de datos: ${target.host}/${target.pathname.slice(1)}.`);
}

void bootstrap().catch((error: unknown) => {
  logger.error(
    `No se pudo iniciar la API: ${error instanceof Error ? error.message : String(error)}`,
  );
  process.exitCode = 1;
});
