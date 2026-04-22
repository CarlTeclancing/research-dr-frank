const { pool } = require('../config/db');

const createContactMessage = async (req, res) => {
  const { name, email, subject, message } = req.body;

  if (!name || !email || !subject || !message) {
    return res.status(400).json({ success: false, message: 'Name, email, subject, and message are required.' });
  }

  if (!/\S+@\S+\.\S+/.test(email)) {
    return res.status(400).json({ success: false, message: 'A valid email address is required.' });
  }

  if (message.trim().length < 20) {
    return res.status(400).json({ success: false, message: 'Message must be at least 20 characters.' });
  }

  try {
    const [result] = await pool.query(
      `INSERT INTO contact_messages (name, email, subject, message)
       VALUES (?, ?, ?, ?)`,
      [name.trim(), email.trim().toLowerCase(), subject.trim(), message.trim()]
    );

    res.status(201).json({
      success: true,
      message: 'Message sent successfully.',
      id: result.insertId,
    });
  } catch (err) {
    console.error('CreateContactMessage error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

const getContactMessages = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT *
       FROM contact_messages
       ORDER BY created_at DESC`
    );

    res.json({ success: true, messages: rows });
  } catch (err) {
    console.error('GetContactMessages error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

const updateContactMessageStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const allowedStatuses = ['new', 'read', 'replied'];

  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid message status.' });
  }

  try {
    const [existing] = await pool.query('SELECT id FROM contact_messages WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Message not found.' });
    }

    await pool.query('UPDATE contact_messages SET status = ? WHERE id = ?', [status, id]);
    const [updated] = await pool.query('SELECT * FROM contact_messages WHERE id = ?', [id]);

    res.json({ success: true, message: 'Message updated successfully.', contactMessage: updated[0] });
  } catch (err) {
    console.error('UpdateContactMessageStatus error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

const deleteContactMessage = async (req, res) => {
  const { id } = req.params;

  try {
    const [existing] = await pool.query('SELECT id FROM contact_messages WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Message not found.' });
    }

    await pool.query('DELETE FROM contact_messages WHERE id = ?', [id]);
    res.json({ success: true, message: 'Message deleted successfully.' });
  } catch (err) {
    console.error('DeleteContactMessage error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = {
  createContactMessage,
  getContactMessages,
  updateContactMessageStatus,
  deleteContactMessage,
};
