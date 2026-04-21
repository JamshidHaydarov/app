import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import db, { initDb } from './db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf-8');
const seed = fs.readFileSync(path.join(__dirname, 'seed.sql'), 'utf-8');

async function migrate() {
  await initDb();

  console.log('Running schema migration...');
  db.exec(schema);

  const alterStatements = [
    'ALTER TABLE addresses ADD COLUMN latitude REAL',
    'ALTER TABLE addresses ADD COLUMN longitude REAL',
    'ALTER TABLE orders ADD COLUMN phone TEXT DEFAULT ""',
    'ALTER TABLE orders ADD COLUMN recipient_name TEXT DEFAULT ""',
    'ALTER TABLE orders ADD COLUMN recipient_phone TEXT DEFAULT ""',
    'ALTER TABLE orders ADD COLUMN address_latitude REAL',
    'ALTER TABLE orders ADD COLUMN address_longitude REAL',
    'ALTER TABLE products ADD COLUMN restaurant_id INTEGER REFERENCES restaurants(id)',
    'ALTER TABLE categories ADD COLUMN name_uz TEXT DEFAULT ""',
    'ALTER TABLE categories ADD COLUMN name_en TEXT DEFAULT ""',
    'ALTER TABLE products ADD COLUMN name_uz TEXT DEFAULT ""',
    'ALTER TABLE products ADD COLUMN name_en TEXT DEFAULT ""',
    'ALTER TABLE products ADD COLUMN description_uz TEXT DEFAULT ""',
    'ALTER TABLE products ADD COLUMN description_en TEXT DEFAULT ""',
    'ALTER TABLE restaurants ADD COLUMN name_uz TEXT DEFAULT ""',
    'ALTER TABLE restaurants ADD COLUMN name_en TEXT DEFAULT ""',
    'ALTER TABLE restaurants ADD COLUMN description_uz TEXT DEFAULT ""',
    'ALTER TABLE restaurants ADD COLUMN description_en TEXT DEFAULT ""',
  ];
  for (const sql of alterStatements) {
    try { db.exec(sql); } catch {}
  }

  console.log('Seeding database...');
  db.exec(seed);

  console.log('Database migration complete!');
  process.exit(0);
}

migrate().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
