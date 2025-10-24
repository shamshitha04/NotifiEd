import Database from 'better-sqlite3';
import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Initialize SQLite database
const db = new Database(join(__dirname, 'database.db'));

// Read and execute the migration SQL
const migrationSQL = readFileSync(join(__dirname, 'migrations', '0001_initial.sql'), 'utf8');

try {
  // Execute the migration
  db.exec(migrationSQL);
  console.log('✅ Database initialized successfully!');
  console.log('📊 Sample data inserted for testing.');
  console.log('🎯 Database ready at: ./server/database.db');
} catch (error) {
  console.error('❌ Error initializing database:', error);
} finally {
  db.close();
}