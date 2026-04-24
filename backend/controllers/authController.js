const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');
require('dotenv').config();

const createResetCodeHash = (userId, code) => {
  return crypto.createHash('sha256').update(`${userId}:${code}`).digest('hex');
};

const DEFAULT_PERMISSIONS = {
  manage_staff: false,
  manage_pages: false,
  manage_team: false,
  manage_researchers: false,
  manage_messages: false,
  manage_posts: false,
  delete_posts: false,
  upload_files: false,
};

const ADMIN_PRESET = {
  ...DEFAULT_PERMISSIONS,
  manage_team: true,
  manage_researchers: true,
  manage_messages: true,
  manage_posts: true,
  delete_posts: true,
  upload_files: true,
};

const EDITOR_PRESET = {
  ...DEFAULT_PERMISSIONS,
  manage_posts: true,
  upload_files: true,
};

const normalizePermissions = (value) => {
  if (!value) return { ...DEFAULT_PERMISSIONS };
  if (typeof value === 'object') return { ...DEFAULT_PERMISSIONS, ...value };

  try {
    return { ...DEFAULT_PERMISSIONS, ...JSON.parse(value) };
  } catch {
    return { ...DEFAULT_PERMISSIONS };
  }
};

const formatUser = (user) => ({
  id: user.id,
  email: user.email,
  name: user.name,
  role: user.role,
  created_at: user.created_at,
  permissions: normalizePermissions(user.permissions),
});

const getSetupStatus = async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT COUNT(*) AS adminCount FROM users WHERE role IN ('admin', 'editor')"
    );
    const adminCount = Number(rows[0]?.adminCount || 0);

    res.json({
      success: true,
      hasAdmin: adminCount > 0,
    });
  } catch (err) {
    console.error('Setup status error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

const listAdmins = async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT id, name, email, role, permissions, created_at FROM users WHERE role IN ('admin', 'editor') ORDER BY created_at ASC"
    );
    res.json({ success: true, admins: rows.map(formatUser) });
  } catch (err) {
    console.error('List admins error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

const login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ success: false, message: 'Email and password are required.' });
  try {
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email.trim().toLowerCase()]);
    if (rows.length === 0)
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    const user = rows[0];
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    const token = jwt.sign(
      { id: user.id, email: user.email, name: user.name, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );
    res.json({ success: true, token, user: formatUser(user) });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

const register = async (req, res) => {
  const { name, email, password, secretKey } = req.body;
  // Simple admin secret key check so random people can't register
  const ADMIN_SECRET = process.env.ADMIN_SECRET_KEY || 'corece-admin-2024';
  if (secretKey !== ADMIN_SECRET)
    return res.status(403).json({ success: false, message: 'Invalid admin secret key.' });
  if (!name || !email || !password)
    return res.status(400).json({ success: false, message: 'Name, email, and password are required.' });
  if (password.length < 8)
    return res.status(400).json({ success: false, message: 'Password must be at least 8 characters.' });
  if (!/\S+@\S+\.\S+/.test(email))
    return res.status(400).json({ success: false, message: 'Invalid email address.' });
  try {
    const [admins] = await pool.query("SELECT id FROM users WHERE role IN ('admin', 'editor') LIMIT 1");
    if (admins.length > 0)
      return res.status(403).json({ success: false, message: 'Admin registration is closed. Sign in or reset your password.' });

    const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email.trim().toLowerCase()]);
    if (existing.length > 0)
      return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
    const hashed = await bcrypt.hash(password, 12);
    const permissions = {
      ...DEFAULT_PERMISSIONS,
      manage_staff: true,
      manage_pages: true,
      manage_team: true,
      manage_researchers: true,
      manage_messages: true,
      manage_posts: true,
      delete_posts: true,
      upload_files: true,
    };
    const [result] = await pool.query(
      'INSERT INTO users (name, email, password, role, permissions) VALUES (?, ?, ?, ?, ?)',
      [name.trim(), email.trim().toLowerCase(), hashed, 'admin', JSON.stringify(permissions)]
    );
    const token = jwt.sign(
      { id: result.insertId, email: email.trim().toLowerCase(), name: name.trim(), role: 'admin' },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );
    res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      token,
      user: formatUser({ id: result.insertId, email: email.trim().toLowerCase(), name: name.trim(), role: 'admin', permissions }),
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

const createAdmin = async (req, res) => {
  const { name, email, password, role, permissions } = req.body;

  if (!req.user || !req.user.permissions?.manage_staff) {
    return res.status(403).json({ success: false, message: 'You do not have permission to manage staff accounts.' });
  }
  if (!name || !email || !password) {
    return res.status(400).json({ success: false, message: 'Name, email, and password are required.' });
  }
  if (password.length < 8) {
    return res.status(400).json({ success: false, message: 'Password must be at least 8 characters.' });
  }
  if (!/\S+@\S+\.\S+/.test(email)) {
    return res.status(400).json({ success: false, message: 'Invalid email address.' });
  }
  if (!['admin', 'editor'].includes(role)) {
    return res.status(400).json({ success: false, message: 'Please choose a valid role.' });
  }

  try {
    const normalizedEmail = email.trim().toLowerCase();
    const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [normalizedEmail]);
    if (existing.length > 0) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
    }

    const hashed = await bcrypt.hash(password, 12);
    const basePermissions = role === 'admin' ? ADMIN_PRESET : EDITOR_PRESET;
    const normalizedPermissions = {
      ...basePermissions,
      ...normalizePermissions(permissions),
      manage_staff: false,
      manage_pages: role === 'admin' ? Boolean(normalizePermissions(permissions).manage_pages) : false,
    };
    const [result] = await pool.query(
      'INSERT INTO users (name, email, password, role, permissions) VALUES (?, ?, ?, ?, ?)',
      [name.trim(), normalizedEmail, hashed, role, JSON.stringify(normalizedPermissions)]
    );

    res.status(201).json({
      success: true,
      message: 'Staff account created successfully.',
      admin: formatUser({ id: result.insertId, name: name.trim(), email: normalizedEmail, role, permissions: normalizedPermissions }),
    });
  } catch (err) {
    console.error('Create admin error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

const getMe = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT id, email, name, role, permissions, created_at FROM users WHERE id = ?', [req.user.id]);
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'User not found.' });
    res.json({ success: true, user: formatUser(rows[0]) });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword)
    return res.status(400).json({ success: false, message: 'Both passwords are required.' });
  if (newPassword.length < 8)
    return res.status(400).json({ success: false, message: 'New password must be at least 8 characters.' });
  try {
    const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [req.user.id]);
    const isMatch = await bcrypt.compare(currentPassword, rows[0].password);
    if (!isMatch) return res.status(401).json({ success: false, message: 'Current password is incorrect.' });
    const hashed = await bcrypt.hash(newPassword, 12);
    await pool.query('UPDATE users SET password = ? WHERE id = ?', [hashed, req.user.id]);
    res.json({ success: true, message: 'Password updated successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

const forgotPassword = async (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ success: false, message: 'Email is required.' });
  }

  try {
    const normalizedEmail = email.trim().toLowerCase();
    const [users] = await pool.query('SELECT id FROM users WHERE email = ?', [normalizedEmail]);

    if (users.length === 0) {
      return res.json({
        success: true,
        message: 'If that email exists, a reset code has been prepared.',
      });
    }

    const resetCode = crypto.randomInt(100000, 1000000).toString();
    const tokenHash = createResetCodeHash(users[0].id, resetCode);

    await pool.query('DELETE FROM password_reset_tokens WHERE user_id = ? OR expires_at < NOW() OR used_at IS NOT NULL', [users[0].id]);
    await pool.query(
      'INSERT INTO password_reset_tokens (user_id, token_hash, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 1 HOUR))',
      [users[0].id, tokenHash]
    );

    res.json({
      success: true,
      message: 'Password reset code created. Use it within 1 hour.',
      resetCode,
    });
  } catch (err) {
    console.error('ForgotPassword error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

const resetPassword = async (req, res) => {
  const { email, code, password } = req.body;
  if (!email || !code || !password) {
    return res.status(400).json({ success: false, message: 'Email, reset code, and new password are required.' });
  }
  if (password.length < 8) {
    return res.status(400).json({ success: false, message: 'Password must be at least 8 characters.' });
  }

  try {
    const normalizedEmail = email.trim().toLowerCase();
    const [users] = await pool.query('SELECT id FROM users WHERE email = ?', [normalizedEmail]);

    if (users.length === 0) {
      return res.status(400).json({ success: false, message: 'This reset code is invalid or has expired.' });
    }

    const tokenHash = createResetCodeHash(users[0].id, code.trim());
    const [tokens] = await pool.query(
      `SELECT id, user_id
       FROM password_reset_tokens
       WHERE token_hash = ? AND expires_at > NOW() AND used_at IS NULL
       LIMIT 1`,
      [tokenHash]
    );

    if (tokens.length === 0) {
      return res.status(400).json({ success: false, message: 'This reset code is invalid or has expired.' });
    }

    const hashed = await bcrypt.hash(password, 12);
    await pool.query('UPDATE users SET password = ? WHERE id = ?', [hashed, tokens[0].user_id]);
    await pool.query('UPDATE password_reset_tokens SET used_at = NOW() WHERE id = ?', [tokens[0].id]);

    res.json({ success: true, message: 'Password reset successfully. You can now sign in.' });
  } catch (err) {
    console.error('ResetPassword error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = {
  getSetupStatus,
  listAdmins,
  login,
  register,
  createAdmin,
  getMe,
  changePassword,
  forgotPassword,
  resetPassword,
};
