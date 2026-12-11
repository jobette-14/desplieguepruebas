import 'dotenv/config';
import { Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import {
  assertConsistentDatabaseConfiguration,
  buildMigrationDataSourceOptions,
  describeDatabaseUrl,
  getDatabaseErrorMessage,
  resolveMigrationDatabaseUrl,
} from './database.config.js';

const logger = new Logger('DatabaseCheck');

interface VersionRow {
  readonly version: string;
}

interface TableRow {
  readonly exists: boolean;
}

interface CountRow {
  readonly total: number;
}

async function main(): Promise<void> {
  let dataSource: DataSource | undefined;

  try {
    assertConsistentDatabaseConfiguration();

    const target = describeDatabaseUrl(resolveMigrationDatabaseUrl());

    logger.log(
      `Comprobando ${target.host}/${target.database} (SSL: ${target.sslMode})...`,
    );

    dataSource = new DataSource(buildMigrationDataSourceOptions());
    await dataSource.initialize();

    const [versionRow] = await dataSource.query<VersionRow[]>(
      'select version() as version',
    );
    const [tableRow] = await dataSource.query<TableRow[]>(
      "select to_regclass('public.products') is not null as exists",
    );

    logger.log(
      `Conexión correcta: ${versionRow.version.split(' ').slice(0, 2).join(' ')}.`,
    );

    if (!tableRow.exists) {
      logger.warn(
        'La tabla products todavía no existe. Ejecuta npm run migration:run o inicia la API para crearla.',
      );
      return;
    }

    const [countRow] = await dataSource.query<CountRow[]>(
      'select count(*)::int as total from products',
    );

    logger.log(`Tabla products: ${countRow.total} producto(s).`);
  } catch (error) {
    logger.error(getDatabaseErrorMessage(error));
    process.exitCode = 1;
  } finally {
    if (dataSource?.isInitialized) {
      await dataSource.destroy();
    }
  }
}

void main();
