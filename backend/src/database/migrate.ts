import { Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import {
  assertConsistentDatabaseConfiguration,
  buildMigrationDataSourceOptions,
  describeDatabaseUrl,
  resolveMigrationDatabaseUrl,
} from './database.config.js';

const logger = new Logger('DatabaseMigrations');
const CONNECT_ATTEMPTS = 2;
const CONNECT_RETRY_DELAY_MS = 2_000;

function delay(milliseconds: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });
}

async function connect(dataSource: DataSource): Promise<void> {
  for (let attempt = 1; ; attempt += 1) {
    try {
      await dataSource.initialize();
      return;
    } catch (error) {
      if (attempt >= CONNECT_ATTEMPTS) {
        throw error;
      }

      logger.warn(
        `No se pudo conectar a Neon (intento ${attempt}/${CONNECT_ATTEMPTS}). Reintentando en ${CONNECT_RETRY_DELAY_MS / 1_000} s...`,
      );
      await delay(CONNECT_RETRY_DELAY_MS);
    }
  }
}

export async function runMigrations(): Promise<void> {
  assertConsistentDatabaseConfiguration();

  const target = describeDatabaseUrl(resolveMigrationDatabaseUrl());
  const dataSource = new DataSource(buildMigrationDataSourceOptions());

  logger.log(
    `Conexión de migraciones: ${target.host}/${target.database} (SSL: ${target.sslMode}).`,
  );

  try {
    await connect(dataSource);

    const executed = await dataSource.runMigrations({ transaction: 'each' });

    if (executed.length === 0) {
      logger.log('Base de datos al día: no hay migraciones pendientes.');
      return;
    }

    logger.log(
      `Migraciones aplicadas: ${executed.map((migration) => migration.name).join(', ')}.`,
    );
  } finally {
    if (dataSource.isInitialized) {
      await dataSource.destroy();
    }
  }
}
