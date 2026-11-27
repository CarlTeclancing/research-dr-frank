const mysql = require('mysql2/promise');
require('dotenv').config();

const sslMode = (process.env.DB_SSL_MODE || '').toUpperCase();
const sslRejectUnauthorized = (process.env.DB_SSL_REJECT_UNAUTHORIZED || '').toLowerCase();

const sslConfig =
  sslMode === 'REQUIRED'
    ? {
        // Managed MySQL providers like Aiven often require TLS but expose a
        // certificate chain that isn't trusted by default in serverless runtimes
        // unless a CA bundle is provided explicitly.
        rejectUnauthorized: sslRejectUnauthorized === 'true',
      }
    : undefined;

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'corece_db',
  ssl: sslConfig,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

async function ensureAuthRoles() {
  const bootstrapSuperAdminEmail = (process.env.BOOTSTRAP_SUPER_ADMIN_EMAIL || 'admin@corece.org')
    .trim()
    .toLowerCase();
  const migrationSteps = [
    {
      label: 'enforce supported user role enum',
      query:
        "ALTER TABLE users MODIFY COLUMN role ENUM('super_admin', 'admin', 'editor') DEFAULT 'editor'",
    },
    {
      label: 'promote first staff user to super admin when none exists',
      query: `
        UPDATE users
        SET role = 'super_admin'
        WHERE id = (
          SELECT id FROM (
            SELECT id
            FROM users
            WHERE role IN ('super_admin', 'admin', 'editor')
            ORDER BY created_at ASC, id ASC
            LIMIT 1
          ) first_super_admin
        )
        AND NOT EXISTS (
          SELECT 1
          FROM (
            SELECT id
            FROM users
            WHERE role = 'super_admin'
            LIMIT 1
          ) existing_super_admin
        )
      `,
    },
    {
      label: 'ensure permissions column exists',
      query: 'ALTER TABLE users ADD COLUMN IF NOT EXISTS permissions JSON NULL',
    },
    {
      label: 'promote bootstrap email to super admin',
      query: `
        UPDATE users
        SET role = 'super_admin'
        WHERE LOWER(email) = ?
      `,
      params: [bootstrapSuperAdminEmail],
    },
    {
      label: 'promote first admin/editor to admin when none exists',
      query: `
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
        AND NOT EXISTS (
          SELECT 1
          FROM (
            SELECT id
            FROM users
            WHERE role = 'admin'
            LIMIT 1
          ) existing_admin
        )
      `,
    },
    {
      label: 'seed permissions for first super admin',
      query: `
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
            WHERE role = 'super_admin'
            ORDER BY created_at ASC, id ASC
            LIMIT 1
          ) first_super_admin
        )
      `,
    },
    {
      label: 'add activities permission to super admins',
      query: `
    UPDATE users
    SET permissions = JSON_SET(
      COALESCE(permissions, JSON_OBJECT()),
      '$.manage_activities',
      TRUE
    )
    WHERE role = 'super_admin'
  `,
    },
  ];

  for (const step of migrationSteps) {
    try {
      await pool.query(step.query, step.params || []);
    } catch (err) {
      console.warn(`Auth bootstrap skipped at step "${step.label}":`, err.message);
    }
  }
}

async function testConnection() {
  try {
    const conn = await pool.getConnection();
    console.log('Database connected successfully');
    conn.release();
  } catch (err) {
    console.error('Database connection failed:', err.message);
    throw err;
  }
}

module.exports = { pool, testConnection, ensureAuthRoles };
