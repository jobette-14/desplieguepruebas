import type { DataSourceOptions } from 'typeorm';
import { ProductEntity } from '../products/model/product.entity.js';
import { CreateProductsTable1796961040651 } from './migrations/1796961040651-CreateProductsTable.js';

const MIGRATIONS = [CreateProductsTable1796961040651];
const NEON_HOST_SUFFIX = '.neon.tech';
const PLACEHOLDER_HOST_PATTERN =
  /EP-XXXX|HOST-POOLER|HOST\.neon\.tech|REGION\.aws\.neon\.tech/i;
const PLACEHOLDER_CREDENTIALS_PATTERN = /CONTRASENA|CONTRASEÑA/i;

export interface DatabaseTarget {
  readonly host: string;
  readonly database: string;
  readonly sslMode: string;
}

interface PgEnvironment {
  readonly host: string;
  readonly database: string;
  readonly user: string;
  readonly password: string;
  readonly port: string;
  readonly sslMode?: string;
  readonly channelBinding?: string;
}

function readEnv(name: string): string | undefined {
  const value = process.env[name]?.trim();

  return value && value.length > 0 ? value : undefined;
}

function stripQuotes(value: string): string {
  const trimmed = value.trim();
  const quoted = /^(['"])(.*)\1$/s.exec(trimmed);

  return quoted ? quoted[2].trim() : trimmed;
}

export function normalizeDatabaseUrl(
  value: string,
  variableName: string,
): string {
  const connectionString = stripQuotes(value);

  if (!connectionString) {
    throw new Error(`${variableName} está vacía.`);
  }

  const hasPlaceholderHost = PLACEHOLDER_HOST_PATTERN.test(connectionString);
  const hasPlaceholderCredentials =
    PLACEHOLDER_CREDENTIALS_PATTERN.test(connectionString) &&
    /USUARIO/i.test(connectionString);

  if (hasPlaceholderHost || hasPlaceholderCredentials) {
    throw new Error(
      `${variableName} todavía contiene los marcadores de backend/.env.example (USUARIO, CONTRASENA o el host de ejemplo). Reemplázala por la cadena completa de tu proyecto de Neon.`,
    );
  }

  let url: URL;

  try {
    url = new URL(connectionString);
  } catch {
    throw new Error(
      `${variableName} no contiene una URL de conexión válida. Copia de nuevo la cadena completa desde Neon > Connect.`,
    );
  }

  if (!['postgres:', 'postgresql:'].includes(url.protocol)) {
    throw new Error(
      `${variableName} debe empezar por postgresql:// o postgres://.`,
    );
  }

  if (!url.hostname) {
    throw new Error(`${variableName} no incluye el host de PostgreSQL.`);
  }

  /*
   * Neon exige SSL y entrega sus cadenas con sslmode=require. pg trata ese
   * modo como verify-full, pero emite una advertencia de seguridad. Dejar la
   * URL explícita en verify-full evita la advertencia y valida el certificado.
   */
  if (url.hostname.endsWith(NEON_HOST_SUFFIX)) {
    url.searchParams.set('sslmode', 'verify-full');
  }

  return url.toString();
}

function readPgEnvironment(): PgEnvironment | undefined {
  const host = readEnv('PGHOST');
  const database = readEnv('PGDATABASE');
  const user = readEnv('PGUSER');
  const password = readEnv('PGPASSWORD');

  if (!host || !database || !user || !password) {
    return undefined;
  }

  return {
    host,
    database,
    user,
    password,
    port: readEnv('PGPORT') ?? '5432',
    sslMode: readEnv('PGSSLMODE'),
    channelBinding: readEnv('PGCHANNELBINDING'),
  };
}

/*
 * La extensión de Neon puede escribir las credenciales como variables PG*
 * (las mismas que usa psql) en lugar de una URL. Se construye la URL aquí
 * para que ambos formatos funcionen sin duplicar secretos en .env.
 */
function buildUrlFromPgEnvironment(
  environment: PgEnvironment,
  useDirectNeonHost: boolean,
): string {
  const host = useDirectNeonHost
    ? normalizeNeonHost(environment.host)
    : environment.host;
  const url = new URL('postgresql://localhost');

  url.hostname = host;
  url.port = environment.port;
  url.username = environment.user;
  url.password = environment.password;
  url.pathname = `/${environment.database}`;

  if (environment.sslMode) {
    url.searchParams.set('sslmode', environment.sslMode);
  }

  if (environment.channelBinding) {
    url.searchParams.set('channel_binding', environment.channelBinding);
  }

  return normalizeDatabaseUrl(
    url.toString(),
    'PGHOST, PGUSER, PGPASSWORD y PGDATABASE',
  );
}

function resolvePgEnvironmentUrl(useDirectNeonHost = false): string | undefined {
  const environment = readPgEnvironment();

  return environment
    ? buildUrlFromPgEnvironment(environment, useDirectNeonHost)
    : undefined;
}

export function resolveRuntimeDatabaseUrl(configuredValue?: string): string {
  const configured = configuredValue?.trim();

  if (configured) {
    return normalizeDatabaseUrl(configured, 'DATABASE_URL');
  }

  const pooled = readEnv('DATABASE_URL');

  if (pooled) {
    return normalizeDatabaseUrl(pooled, 'DATABASE_URL');
  }

  const direct = readEnv('DATABASE_URL_UNPOOLED');

  if (direct) {
    return normalizeDatabaseUrl(direct, 'DATABASE_URL_UNPOOLED');
  }

  const pgEnvironmentUrl = resolvePgEnvironmentUrl();

  if (pgEnvironmentUrl) {
    return pgEnvironmentUrl;
  }

  throw new Error(
    'No hay ninguna conexión de Neon configurada. Copia backend/.env.example a backend/.env y pega la cadena pooled en DATABASE_URL (o la directa en DATABASE_URL_UNPOOLED), o define PGHOST, PGDATABASE, PGUSER y PGPASSWORD.',
  );
}

export function resolveMigrationDatabaseUrl(): string {
  const direct = readEnv('DATABASE_URL_UNPOOLED');

  if (direct) {
    return normalizeDatabaseUrl(direct, 'DATABASE_URL_UNPOOLED');
  }

  const pooled = readEnv('DATABASE_URL');

  if (pooled) {
    return normalizeDatabaseUrl(pooled, 'DATABASE_URL');
  }

  const pgEnvironmentUrl = resolvePgEnvironmentUrl(true);

  if (pgEnvironmentUrl) {
    return pgEnvironmentUrl;
  }

  throw new Error(
    'No hay ninguna conexión de Neon configurada para las migraciones. Copia backend/.env.example a backend/.env y pega la cadena directa en DATABASE_URL_UNPOOLED (o la pooled en DATABASE_URL), o define PGHOST, PGDATABASE, PGUSER y PGPASSWORD.',
  );
}

export function describeDatabaseUrl(value: string): DatabaseTarget {
  const url = new URL(value);

  return {
    host: url.hostname,
    database: url.pathname.replace(/^\/+/, '') || '(predeterminada)',
    sslMode: url.searchParams.get('sslmode') ?? 'predeterminado',
  };
}

function normalizeNeonHost(host: string): string {
  return host.replace(/-pooler(?=\.)/, '');
}

/*
 * Evita un error difícil de diagnosticar: migrar en una base y ejecutar la API
 * contra otra. Solo compara cuando ambas variables están definidas y son Neon.
 */
export function assertConsistentDatabaseConfiguration(): void {
  const pooled = readEnv('DATABASE_URL');
  const direct = readEnv('DATABASE_URL_UNPOOLED');

  if (!pooled || !direct) {
    return;
  }

  const runtimeTarget = describeDatabaseUrl(
    normalizeDatabaseUrl(pooled, 'DATABASE_URL'),
  );
  const migrationTarget = describeDatabaseUrl(
    normalizeDatabaseUrl(direct, 'DATABASE_URL_UNPOOLED'),
  );

  if (
    !runtimeTarget.host.endsWith(NEON_HOST_SUFFIX) ||
    !migrationTarget.host.endsWith(NEON_HOST_SUFFIX)
  ) {
    return;
  }

  if (
    normalizeNeonHost(runtimeTarget.host) !==
      normalizeNeonHost(migrationTarget.host) ||
    runtimeTarget.database !== migrationTarget.database
  ) {
    throw new Error(
      `DATABASE_URL y DATABASE_URL_UNPOOLED apuntan a bases distintas (${runtimeTarget.host}/${runtimeTarget.database} y ${migrationTarget.host}/${migrationTarget.database}). Usa las dos cadenas del mismo proyecto de Neon.`,
    );
  }
}

export function getDatabaseErrorMessage(error: unknown): string {
  const rawDetail = error instanceof Error ? error.message : String(error);
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';
  const detail =
    rawDetail.trim() ||
    (code ? `Error de red (${code})` : 'Error sin detalle adicional');
  const hints: string[] = [];
  const isConfigurationError =
    /No hay ninguna conexión|todavía contiene los marcadores|bases distintas/i.test(
      detail,
    );

  if (isConfigurationError) {
    hints.push(
      'Edita backend/.env con las cadenas de tu proyecto de Neon y vuelve a intentarlo.',
    );
  } else if (
    /password authentication failed|SASL|SCRAM|authentication/i.test(detail)
  ) {
    hints.push(
      'Revisa el usuario y la contraseña. Copia de nuevo la cadena desde Neon para conservar la codificación de los caracteres especiales.',
    );
  } else if (
    code === 'ENOTFOUND' ||
    /getaddrinfo ENOTFOUND|ENOTFOUND/i.test(detail)
  ) {
    hints.push(
      'El host no existe. Comprueba que copiaste la cadena completa y que el proyecto de Neon sigue activo.',
    );
  } else if (
    code === 'ECONNREFUSED' ||
    code === 'ETIMEDOUT' ||
    /ECONNREFUSED|ETIMEDOUT|timeout|timed out/i.test(detail)
  ) {
    hints.push(
      'El servidor no respondió. Revisa tu conexión a internet, el firewall y que el proyecto de Neon no esté suspendido.',
    );
  } else if (/does not exist|3D000/i.test(`${detail} ${code}`)) {
    hints.push(
      'La base de datos no existe. Usa el nombre que aparece en tu cadena de Neon (por ejemplo, neondb).',
    );
  } else if (/certificate|self-signed|SSL|TLS/i.test(detail)) {
    hints.push(
      'Revisa la parte SSL de la cadena. Neon necesita SSL; deja que el backend use sslmode=verify-full.',
    );
  }

  if (isConfigurationError) {
    return [detail, ...hints].join('\n');
  }

  const detailWithCode =
    code && !detail.includes(code) ? `${detail} (código ${code})` : detail;

  return [
    'No se pudo conectar a PostgreSQL de Neon.',
    `Detalle: ${detailWithCode}`,
    ...hints,
  ].join('\n');
}

function buildBaseOptions(url: string): DataSourceOptions {
  return {
    type: 'postgres',
    url,
    entities: [ProductEntity],
    migrations: MIGRATIONS,
    migrationsRun: false,
    synchronize: false,
    connectTimeoutMS: 30_000,
  };
}

export function buildRuntimeDataSourceOptions(
  databaseUrl?: string,
): DataSourceOptions {
  return {
    ...buildBaseOptions(resolveRuntimeDatabaseUrl(databaseUrl)),
    extra: {
      max: 10,
      application_name: 'rosato-reposteria-api',
    },
  };
}

export function buildMigrationDataSourceOptions(): DataSourceOptions {
  return {
    ...buildBaseOptions(resolveMigrationDatabaseUrl()),
    extra: {
      max: 1,
      application_name: 'rosato-reposteria-migrations',
    },
  };
}
