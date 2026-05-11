const { pool } = require('../config/db');
const path = require('path');

const MAX_CV_NAME_LENGTH = 255;

const trimToLength = (value, maxLength) => {
  if (!value || value.length <= maxLength) return value || null;
  return value.slice(0, maxLength);
};

const truncateFilenamePreservingExtension = (filename, maxLength = MAX_CV_NAME_LENGTH) => {
  if (!filename) return null;
  if (filename.length <= maxLength) return filename;

  const ext = path.extname(filename);
  const name = path.basename(filename, ext);

  if (!ext || ext.length >= maxLength) {
    return trimToLength(filename, maxLength);
  }

  return `${name.slice(0, maxLength - ext.length)}${ext}`;
};

const getCvDisplayName = (cvUrl, cvName) => {
  if (cvName) return truncateFilenamePreservingExtension(cvName);
  if (!cvUrl) return null;

  const savedName = cvUrl.split('/').pop();
  const displayName = savedName.replace(/^\d+-\d+-/, '');
  return displayName === savedName ? null : truncateFilenamePreservingExtension(displayName);
};

// Get all researchers
const getResearchers = async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM researchers ORDER BY display_order ASC, created_at ASC'
    );
    res.json({ success: true, researchers: rows });
  } catch (err) {
    console.error('GetResearchers error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// Get single researcher profile
const getResearcher = async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM researchers WHERE id = ?',
      [req.params.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Researcher not found.' });
    }
    res.json({ success: true, researcher: rows[0] });
  } catch (err) {
    console.error('GetResearcher error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// Create researcher
const createResearcher = async (req, res) => {
  const {
    name,
    title,
    specialization,
    image,
    about,
    education,
    research_interests,
    cv_url,
    cv_name,
    publications,
    projects,
    contributions,
    display_order,
  } = req.body;

  if (!name || !title) {
    return res.status(400).json({
      success: false,
      message: 'Name and title are required.',
    });
  }

  if (!cv_url) {
    return res.status(400).json({
      success: false,
      message: 'CV is required. Please upload a document.',
    });
  }

  const cvDisplayName = getCvDisplayName(cv_url, cv_name);

  try {
    const [result] = await pool.query(
      `INSERT INTO researchers 
       (name, title, specialization, image, about, education, research_interests, cv_url, cv_name, publications, projects, contributions, display_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name,
        title,
        specialization || null,
        image || null,
        about || null,
        education ? JSON.stringify(education) : null,
        research_interests ? JSON.stringify(research_interests) : null,
        cv_url || null,
        cvDisplayName,
        publications ? JSON.stringify(publications) : null,
        projects ? JSON.stringify(projects) : null,
        contributions ? JSON.stringify(contributions) : null,
        display_order || 0,
      ]
    );

    const [newResearcher] = await pool.query(
      'SELECT * FROM researchers WHERE id = ?',
      [result.insertId]
    );

    res.status(201).json({ success: true, researcher: newResearcher[0] });
  } catch (err) {
    console.error('CreateResearcher error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// Update researcher
const updateResearcher = async (req, res) => {
  const { id } = req.params;
  const {
    name,
    title,
    specialization,
    image,
    about,
    education,
    research_interests,
    cv_url,
    cv_name,
    publications,
    projects,
    contributions,
    display_order,
  } = req.body;

  if (!name || !title) {
    return res.status(400).json({
      success: false,
      message: 'Name and title are required.',
    });
  }

  if (!cv_url) {
    return res.status(400).json({
      success: false,
      message: 'CV is required. Please upload a document.',
    });
  }

  const cvDisplayName = getCvDisplayName(cv_url, cv_name);

  try {
    await pool.query(
      `UPDATE researchers 
       SET name=?, title=?, specialization=?, image=?, about=?, education=?, research_interests=?, cv_url=?, cv_name=?, publications=?, projects=?, contributions=?, display_order=?
       WHERE id=?`,
      [
        name,
        title,
        specialization || null,
        image || null,
        about || null,
        education ? JSON.stringify(education) : null,
        research_interests ? JSON.stringify(research_interests) : null,
        cv_url || null,
        cvDisplayName,
        publications ? JSON.stringify(publications) : null,
        projects ? JSON.stringify(projects) : null,
        contributions ? JSON.stringify(contributions) : null,
        display_order || 0,
        id,
      ]
    );

    const [updated] = await pool.query(
      'SELECT * FROM researchers WHERE id = ?',
      [id]
    );

    res.json({ success: true, researcher: updated[0] });
  } catch (err) {
    console.error('UpdateResearcher error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// Delete researcher
const deleteResearcher = async (req, res) => {
  const { id } = req.params;

  try {
    const [rows] = await pool.query(
      'SELECT * FROM researchers WHERE id = ?',
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Researcher not found.' });
    }

    await pool.query('DELETE FROM researchers WHERE id = ?', [id]);

    res.json({ success: true, message: 'Researcher deleted successfully.' });
  } catch (err) {
    console.error('DeleteResearcher error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = {
  getResearchers,
  getResearcher,
  createResearcher,
  updateResearcher,
  deleteResearcher,
};
