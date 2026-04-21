const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');
require('dotenv').config();

const createResetCodeHash = (userId, code) => {
  return crypto.createHash('sha256').update(`${userId}:${code}`).digest('hex');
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
    res.json({ success: true, token, user: { id: user.id, email: user.email, name: user.name, role: user.role } });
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
    const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email.trim().toLowerCase()]);
    if (existing.length > 0)
      return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
    const hashed = await bcrypt.hash(password, 12);
    const [result] = await pool.query(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      [name.trim(), email.trim().toLowerCase(), hashed, 'admin']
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
      user: { id: result.insertId, email: email.trim().toLowerCase(), name: name.trim(), role: 'admin' },
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

const getMe = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT id, email, name, role, created_at FROM users WHERE id = ?', [req.user.id]);
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'User not found.' });
    res.json({ success: true, user: rows[0] });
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
  login,
  register,
  getMe,
  changePassword,
  forgotPassword,
  resetPassword,
};
