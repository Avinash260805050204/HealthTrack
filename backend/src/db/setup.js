import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pool } from './pool.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbDir = path.resolve(__dirname, '../../../database');

const run = async () => {
  const shouldSeed = process.argv.includes('--seed');
  try {
    const schemaSql = await fs.readFile(path.join(dbDir, 'schema.sql'), 'utf-8');
    await pool.query(schemaSql);
    console.log('Database schema applied successfully.');

    if (shouldSeed) {
      const seedSql = await fs.readFile(path.join(dbDir, 'seed.sql'), 'utf-8');
      await pool.query(seedSql);
      console.log('Sample symptom data seeded successfully (if table was empty).');
    }
  } catch (err) {
    console.error('Database setup failed:', err.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
};

run();
