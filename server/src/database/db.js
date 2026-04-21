import initSqlJs from 'sql.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbDir = path.join(__dirname, '..', '..', 'data');
const dbPath = path.join(dbDir, 'food_delivery.db');

if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

let db;
let inTransaction = false;
let saveTimer = null;
const SAVE_DELAY = 500; // ms

async function initDb() {
  if (db) return db;
  const SQL = await initSqlJs();

  if (fs.existsSync(dbPath)) {
    const buffer = fs.readFileSync(dbPath);
    db = new SQL.Database(buffer);
  } else {
    db = new SQL.Database();
  }
  db.run('PRAGMA foreign_keys = ON');
  return db;
}

function saveImmediate() {
  if (!db) return;
  if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
  const data = db.export();
  fs.writeFileSync(dbPath, Buffer.from(data));
}

function save() {
  if (!db) return;
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(saveImmediate, SAVE_DELAY);
}

// Save on process exit
process.on('exit', () => { if (db) saveImmediate(); });
process.on('SIGINT', () => { if (db) saveImmediate(); process.exit(); });
process.on('SIGTERM', () => { if (db) saveImmediate(); process.exit(); });

const dbHelper = {
  prepare(sql) {
    return {
      all(...params) {
        const stmt = db.prepare(sql);
        if (params.length) stmt.bind(params);
        const rows = [];
        while (stmt.step()) rows.push(stmt.getAsObject());
        stmt.free();
        return rows;
      },
      get(...params) {
        const stmt = db.prepare(sql);
        if (params.length) stmt.bind(params);
        let row = null;
        if (stmt.step()) row = stmt.getAsObject();
        stmt.free();
        return row;
      },
      run(...params) {
        const stmt = db.prepare(sql);
        if (params.length) stmt.bind(params);
        stmt.step();
        stmt.free();
        const changes = db.getRowsModified();
        const lastId = db.exec('SELECT last_insert_rowid()');
        const lastInsertRowid = lastId[0]?.values[0]?.[0];
        if (!inTransaction) save();
        return { changes, lastInsertRowid };
      },
    };
  },
  exec(sql) {
    db.exec(sql);
    saveImmediate();
  },
  transaction(fn) {
    return (...args) => {
      db.run('BEGIN');
      inTransaction = true;
      try {
        const result = fn(...args);
        db.run('COMMIT');
        inTransaction = false;
        save();
        return result;
      } catch (e) {
        inTransaction = false;
        try { db.run('ROLLBACK'); } catch {}
        throw e;
      }
    };
  },
  getRowsModified() {
    return db.getRowsModified();
  },
};

export { initDb };
export default dbHelper;
