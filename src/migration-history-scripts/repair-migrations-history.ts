import * as dotenv from 'dotenv';
import { existsSync, readdirSync, readFileSync } from 'fs';
import { join } from 'path';
import dataSource from '../config/typeorm.config';

dotenv.config();

interface MigrationRecord {
  name: string;
  timestamp: number;
  file: string;
}

function getArgValue(name: string): string | undefined {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : undefined;
}

function getRepairTarget(): number | 'all' {
  if (process.argv.includes('--all')) {
    return 'all';
  }

  const upTo = getArgValue('--up-to');

  if (!upTo) {
    throw new Error(
      'Choose what history to repair: use --up-to <timestamp> or --all. Example: npm run migration:repair-history -- --up-to 1778200000000',
    );
  }

  const timestamp = Number(upTo);

  if (!Number.isInteger(timestamp)) {
    throw new Error(`Invalid --up-to timestamp: ${upTo}`);
  }

  return timestamp;
}

function getMigrationRecords(): MigrationRecord[] {
  const migrationsDir = join(__dirname, '..', 'migrations');

  if (!existsSync(migrationsDir)) {
    throw new Error(`Migrations directory not found: ${migrationsDir}`);
  }

  return readdirSync(migrationsDir)
    .filter((file) => /\.(ts|js)$/.test(file) && !file.endsWith('.d.ts'))
    .map((file) => {
      const content = readFileSync(join(migrationsDir, file), 'utf8');
      const classMatch = content.match(/export\s+class\s+([A-Za-z0-9_]+?(\d{13}))\s+implements\s+MigrationInterface/);

      if (!classMatch) {
        throw new Error(`Could not find migration class in ${file}`);
      }

      return {
        name: classMatch[1],
        timestamp: Number(classMatch[2]),
        file,
      };
    })
    .sort((a, b) => a.timestamp - b.timestamp || a.file.localeCompare(b.file));
}

async function main(): Promise<void> {
  const dryRun = process.argv.includes('--dry-run');
  const repairTarget = getRepairTarget();
  const migrations = getMigrationRecords().filter((migration) => {
    return repairTarget === 'all' || migration.timestamp <= repairTarget;
  });

  await dataSource.initialize();

  try {
    const [{ exists }] = await dataSource.query(
      `SELECT to_regclass('public.migrations') IS NOT NULL AS "exists"`,
    );

    if (!exists && dryRun) {
      console.log('Migrations table does not exist. It would be created before inserting rows.');
    }

    if (!exists && !dryRun) {
      await dataSource.query(`
        CREATE TABLE "migrations" (
          "id" SERIAL NOT NULL,
          "timestamp" bigint NOT NULL,
          "name" character varying NOT NULL,
          CONSTRAINT "PK_migrations_id" PRIMARY KEY ("id")
        )
      `);
    }

    const existingRows = exists
      ? await dataSource.query(`SELECT "name" FROM "migrations"`)
      : [];
    const existingNames = new Set(existingRows.map((row: { name: string }) => row.name));
    const missing = migrations.filter((migration) => !existingNames.has(migration.name));

    if (missing.length === 0) {
      console.log('Migrations table already contains all source migrations.');
      return;
    }

    console.log(`Missing migration rows: ${missing.length}`);
    for (const migration of missing) {
      console.log(`${migration.timestamp} ${migration.name}`);
    }

    if (dryRun) {
      console.log('Dry run only. Re-run without --dry-run to insert these rows.');
      return;
    }

    await dataSource.transaction(async (manager) => {
      for (const migration of missing) {
        await manager.query(
          `INSERT INTO "migrations"("timestamp", "name") VALUES ($1, $2)`,
          [migration.timestamp, migration.name],
        );
      }
    });

    console.log(`Inserted ${missing.length} migration history rows.`);
  } finally {
    await dataSource.destroy();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
