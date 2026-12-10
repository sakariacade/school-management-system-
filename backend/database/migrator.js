const fs = require('fs');
const path = require('path');

const MIGRATIONS_DIR = path.join(__dirname, 'migrations');

function listMigrationFiles() {
  if (!fs.existsSync(MIGRATIONS_DIR)) return [];
  return fs
    .readdirSync(MIGRATIONS_DIR)
    .filter((f) => f.endsWith('.sql'))
    .sort();
}

async function runMySqlMigrations(conn) {
  await conn.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id INT AUTO_INCREMENT PRIMARY KEY,
      version VARCHAR(100) NOT NULL UNIQUE,
      name VARCHAR(255) NOT NULL,
      applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB;
  `);

  const [appliedRows] = await conn.query('SELECT version, applied_at FROM schema_migrations ORDER BY version ASC');
  const appliedMap = new Map(appliedRows.map((r) => [r.version, r.applied_at]));
  const files = listMigrationFiles();
  const newlyApplied = [];

  for (const file of files) {
    const version = file.split('_')[0];
    if (appliedMap.has(version)) continue;

    const sql = fs.readFileSync(path.join(MIGRATIONS_DIR, file), 'utf8');
    await conn.query(sql);
    await conn.query('INSERT INTO schema_migrations (version, name) VALUES (?, ?)', [version, file]);
    newlyApplied.push(file);
  }

  return { appliedCount: newlyApplied.length, newlyApplied, totalFiles: files.length };
}

function getMigrationCatalog() {
  return listMigrationFiles().map((file) => ({
    version: file.split('_')[0],
    name: file,
    sqlPreview: fs.readFileSync(path.join(MIGRATIONS_DIR, file), 'utf8').slice(0, 600),
  }));
}

module.exports = {
  listMigrationFiles,
  runMySqlMigrations,
  getMigrationCatalog,
};
