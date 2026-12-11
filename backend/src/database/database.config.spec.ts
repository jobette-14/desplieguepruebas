import {
  assertConsistentDatabaseConfiguration,
  buildMigrationDataSourceOptions,
  buildRuntimeDataSourceOptions,
  describeDatabaseUrl,
  normalizeDatabaseUrl,
} from './database.config.js';

const POOLED_URL =
  'postgresql://usuario:clave@ep-demo-123-pooler.us-east-2.aws.neon.tech/neondb?sslmode=require&channel_binding=require';
const DIRECT_URL =
  'postgresql://usuario:clave@ep-demo-123.us-east-2.aws.neon.tech/neondb?sslmode=require&channel_binding=require';

const ORIGINAL_DATABASE_URL = process.env.DATABASE_URL;
const ORIGINAL_DATABASE_URL_UNPOOLED = process.env.DATABASE_URL_UNPOOLED;

const PG_ENV_KEYS = [
  'PGHOST',
  'PGDATABASE',
  'PGUSER',
  'PGPASSWORD',
  'PGPORT',
  'PGSSLMODE',
  'PGCHANNELBINDING',
] as const;

const ORIGINAL_PG_ENV = Object.fromEntries(
  PG_ENV_KEYS.map((key) => [key, process.env[key]]),
) as Record<(typeof PG_ENV_KEYS)[number], string | undefined>;

function clearPgEnv(): void {
  for (const key of PG_ENV_KEYS) {
    delete process.env[key];
  }
}

function restorePgEnv(): void {
  for (const key of PG_ENV_KEYS) {
    const value = ORIGINAL_PG_ENV[key];

    if (value === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = value;
    }
  }
}

function restoreEnv(): void {
  if (ORIGINAL_DATABASE_URL === undefined) {
    delete process.env.DATABASE_URL;
  } else {
    process.env.DATABASE_URL = ORIGINAL_DATABASE_URL;
  }

  if (ORIGINAL_DATABASE_URL_UNPOOLED === undefined) {
    delete process.env.DATABASE_URL_UNPOOLED;
  } else {
    process.env.DATABASE_URL_UNPOOLED = ORIGINAL_DATABASE_URL_UNPOOLED;
  }
}

describe('database configuration', () => {
  beforeEach(() => {
    clearPgEnv();
  });

  afterEach(() => {
    restoreEnv();
    restorePgEnv();
  });

  it('normalizes Neon URLs to verify-full without losing other parameters', () => {
    const normalized = normalizeDatabaseUrl(POOLED_URL, 'DATABASE_URL');

    expect(normalized).toContain('sslmode=verify-full');
    expect(normalized).toContain('channel_binding=require');
    expect(normalized).not.toContain('sslmode=require');
  });

  it('uses the configured runtime URL and disables synchronize', () => {
    const options = buildRuntimeDataSourceOptions(POOLED_URL);
    const target = describeDatabaseUrl(options.url as string);

    expect(target).toEqual({
      host: 'ep-demo-123-pooler.us-east-2.aws.neon.tech',
      database: 'neondb',
      sslMode: 'verify-full',
    });
    expect(options.synchronize).toBe(false);
    expect(options.migrationsRun).toBe(false);
  });

  it('falls back to the direct URL when DATABASE_URL is missing', () => {
    delete process.env.DATABASE_URL;
    process.env.DATABASE_URL_UNPOOLED = DIRECT_URL;

    const target = describeDatabaseUrl(
      buildRuntimeDataSourceOptions().url as string,
    );

    expect(target.host).toBe('ep-demo-123.us-east-2.aws.neon.tech');
  });

  it('falls back to the pooled URL for migrations when the direct one is missing', () => {
    process.env.DATABASE_URL = POOLED_URL;
    delete process.env.DATABASE_URL_UNPOOLED;

    const target = describeDatabaseUrl(
      buildMigrationDataSourceOptions().url as string,
    );

    expect(target.host).toBe('ep-demo-123-pooler.us-east-2.aws.neon.tech');
  });

  it('builds URLs from PG environment variables when no URL is configured', () => {
    delete process.env.DATABASE_URL;
    delete process.env.DATABASE_URL_UNPOOLED;
    process.env.PGHOST = 'ep-demo-123-pooler.us-east-2.aws.neon.tech';
    process.env.PGDATABASE = 'neondb';
    process.env.PGUSER = 'usuario';
    process.env.PGPASSWORD = 'clave';
    process.env.PGSSLMODE = 'require';

    const runtime = describeDatabaseUrl(
      buildRuntimeDataSourceOptions().url as string,
    );
    const migration = describeDatabaseUrl(
      buildMigrationDataSourceOptions().url as string,
    );

    expect(runtime).toEqual({
      host: 'ep-demo-123-pooler.us-east-2.aws.neon.tech',
      database: 'neondb',
      sslMode: 'verify-full',
    });
    expect(migration).toEqual({
      host: 'ep-demo-123.us-east-2.aws.neon.tech',
      database: 'neondb',
      sslMode: 'verify-full',
    });
  });

  it('percent-encodes credentials from PG environment variables', () => {
    delete process.env.DATABASE_URL;
    delete process.env.DATABASE_URL_UNPOOLED;
    process.env.PGHOST = 'localhost';
    process.env.PGDATABASE = 'neondb';
    process.env.PGUSER = 'usuario@dominio';
    process.env.PGPASSWORD = 'clave@con/barra';

    const url = new URL(buildRuntimeDataSourceOptions().url as string);

    expect(url.username).toBe('usuario%40dominio');
    expect(url.password).toBe('clave%40con%2Fbarra');
  });

  it('ignores incomplete PG environment variables', () => {
    delete process.env.DATABASE_URL;
    delete process.env.DATABASE_URL_UNPOOLED;
    process.env.PGHOST = 'ep-demo-123.neon.tech';
    process.env.PGDATABASE = 'neondb';
    process.env.PGUSER = 'usuario';

    expect(() => buildRuntimeDataSourceOptions()).toThrow(
      /No hay ninguna conexión de Neon/i,
    );
  });

  it('rejects URLs that still contain template placeholders', () => {
    expect(() =>
      buildRuntimeDataSourceOptions(
        'postgresql://USUARIO:CONTRASENA@EP-XXXX-POOLER.REGION.aws.neon.tech/neondb?sslmode=require',
      ),
    ).toThrow(/marcadores/i);
  });

  it('explains when no database URL is configured', () => {
    delete process.env.DATABASE_URL;
    delete process.env.DATABASE_URL_UNPOOLED;

    expect(() => buildRuntimeDataSourceOptions()).toThrow(
      /No hay ninguna conexión de Neon/i,
    );
  });

  it('rejects protocols other than PostgreSQL', () => {
    expect(() =>
      buildRuntimeDataSourceOptions('mysql://usuario:clave@localhost/neondb'),
    ).toThrow(/postgresql:\/\//i);
  });

  it('detects pooled and direct URLs that point to different databases', () => {
    process.env.DATABASE_URL = POOLED_URL;
    process.env.DATABASE_URL_UNPOOLED =
      'postgresql://usuario:clave@ep-otra-456.us-east-2.aws.neon.tech/otra?sslmode=require';

    expect(() => assertConsistentDatabaseConfiguration()).toThrow(
      /bases distintas/i,
    );
  });

  it('accepts pooled and direct URLs from the same Neon database', () => {
    process.env.DATABASE_URL = POOLED_URL;
    process.env.DATABASE_URL_UNPOOLED = DIRECT_URL;

    expect(() => assertConsistentDatabaseConfiguration()).not.toThrow();
  });
});
