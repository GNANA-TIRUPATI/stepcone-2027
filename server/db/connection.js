import fs from 'node:fs';
import path from 'node:path';
import initSqlJs from 'sql.js/dist/sql-wasm-inline.js';
import { config } from '../config.js';

let wrappedDb = null;
let initPromise = null;

function createSyncWrapper(sqlDb, filePath) {
  let inTransaction = false;

  const persist = () => {
    if (inTransaction) return;
    try {
      const dir = path.dirname(filePath);
      fs.mkdirSync(dir, { recursive: true });
      const data = sqlDb.export();
      fs.writeFileSync(filePath, Buffer.from(data));
    } catch (err) {
      console.error('[db] persist warning:', err.message);
    }
  };

  const normalizeParams = (args) => {
    if (args.length === 0) return [];
    if (args.length === 1 && Array.isArray(args[0])) return args[0];
    return args.map((v) => (v === undefined ? null : v));
  };

  return {
    exec(sql) {
      const trimmed = sql.trim().toUpperCase();
      if (trimmed === 'BEGIN' || trimmed.startsWith('BEGIN ')) {
        inTransaction = true;
        sqlDb.run('BEGIN');
        return;
      }
      if (trimmed === 'COMMIT' || trimmed === 'END') {
        sqlDb.run('COMMIT');
        inTransaction = false;
        persist();
        return;
      }
      if (trimmed === 'ROLLBACK') {
        try {
          sqlDb.run('ROLLBACK');
        } finally {
          inTransaction = false;
        }
        return;
      }
      sqlDb.exec(sql);
      if (!/^\s*(SELECT|PRAGMA)\b/i.test(sql)) {
        persist();
      }
    },

    prepare(sql) {
      return {
        get(...args) {
          const stmt = sqlDb.prepare(sql);
          try {
            const params = normalizeParams(args);
            if (params.length) stmt.bind(params);
            if (stmt.step()) {
              return stmt.getAsObject();
            }
            return undefined;
          } finally {
            stmt.free();
          }
        },
        all(...args) {
          const stmt = sqlDb.prepare(sql);
          const rows = [];
          try {
            const params = normalizeParams(args);
            if (params.length) stmt.bind(params);
            while (stmt.step()) {
              rows.push(stmt.getAsObject());
            }
            return rows;
          } finally {
            stmt.free();
          }
        },
        run(...args) {
          const params = normalizeParams(args);
          sqlDb.run(sql, params);
          const changes = sqlDb.getRowsModified();
          const row = sqlDb.exec('SELECT last_insert_rowid() AS id');
          const lastInsertRowid = row?.[0]?.values?.[0]?.[0] ?? 0;
          persist();
          return { changes, lastInsertRowid };
        },
      };
    },
  };
}

export async function initDb() {
  if (wrappedDb) return wrappedDb;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const init = typeof initSqlJs === 'function' ? initSqlJs : initSqlJs.default;
    const SQL = await init();
    const dir = path.dirname(config.dbPath);
    fs.mkdirSync(dir, { recursive: true });

    let sqlDb;
    if (fs.existsSync(config.dbPath)) {
      const fileBuf = fs.readFileSync(config.dbPath);
      sqlDb = new SQL.Database(fileBuf);
    } else {
      sqlDb = new SQL.Database();
    }
    sqlDb.exec('PRAGMA foreign_keys = ON;');
    wrappedDb = createSyncWrapper(sqlDb, config.dbPath);
    return wrappedDb;
  })();

  return initPromise;
}

export function getDb() {
  if (!wrappedDb) {
    throw new Error('Database not initialized. Call await initDb() first.');
  }
  return wrappedDb;
}
