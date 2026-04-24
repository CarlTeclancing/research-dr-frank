const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'corece_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

async function ensureAuthRoles() {
  await pool.query(
    "UPDATE users SET role = 'admin' WHERE role = 'super_admin'"
  );

  await pool.query(
    "ALTER TABLE users MODIFY COLUMN role ENUM('admin', 'editor') DEFAULT 'editor'"
  );

  await pool.query(
    'ALTER TABLE users ADD COLUMN IF NOT EXISTS permissions JSON NULL'
  );

  await pool.query(`
    UPDATE users
    SET role = 'admin'
    WHERE id = (
      SELECT id FROM (
        SELECT id
        FROM users
        WHERE role IN ('admin', 'editor')
        ORDER BY created_at ASC, id ASC
        LIMIT 1
      ) first_admin
    )
  `);

  await pool.query(`
    UPDATE users
    SET permissions = JSON_OBJECT(
      'manage_staff', true,
      'manage_pages', true,
      'manage_team', true,
      'manage_researchers', true,
      'manage_messages', true,
      'manage_posts', true,
      'delete_posts', true,
      'upload_files', true
    )
    WHERE id = (
      SELECT id FROM (
        SELECT id
        FROM users
        ORDER BY created_at ASC, id ASC
        LIMIT 1
      ) first_user
    )
  `);
}

async function testConnection() {
  try {
    const conn = await pool.getConnection();
    console.log('✅ Database connected successfully');
    conn.release();
  } catch (err) {
    console.error('❌ Database connection failed:', err.message);
    process.exit(1);
  }
}

module.exports = { pool, testConnection, ensureAuthRoles };
