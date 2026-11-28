/**
 * Opens a SQLite database using better-sqlite3 when its native addon is available,
 * falling back to Node's built-in node:sqlite DatabaseSync when native compilation
 * is unavailable (e.g., newer Node versions without C++ build tools).
 */
function openDatabase(filename) {
  try {
    const BetterSqlite3 = require('better-sqlite3');
    return new BetterSqlite3(filename);
  } catch (error) {
    if (error.code !== 'ERR_DLOPEN_FAILED' && error.code !== 'MODULE_NOT_FOUND' && !/Could not locate the bindings file/i.test(error.message)) {
      throw error;
    }
  }

  const { DatabaseSync } = require('node:sqlite');
  const database = new DatabaseSync(filename);

  database.pragma = (statement) => {
    database.exec(`PRAGMA ${statement}`);
  };

  database.transaction = (fn) => (...args) => {
    database.exec('BEGIN IMMEDIATE');
    try {
      const result = fn(...args);
      database.exec('COMMIT');
      return result;
    } catch (err) {
      database.exec('ROLLBACK');
      throw err;
    }
  };

  return database;
}

module.exports = { openDatabase };
