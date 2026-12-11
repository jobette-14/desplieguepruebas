import 'dotenv/config';
import { Logger } from '@nestjs/common';
import { getDatabaseErrorMessage } from './database.config.js';
import { runMigrations } from './migrate.js';

const logger = new Logger('RunMigrations');

try {
  await runMigrations();
} catch (error) {
  logger.error(getDatabaseErrorMessage(error));
  process.exitCode = 1;
}
