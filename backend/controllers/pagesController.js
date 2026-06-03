const { pool } = require('../config/db');

const getPageByName = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM pages WHERE name = ?', [req.params.name]);
    if (rows.length === 0) {
      return res.json({
        success: true,
        page: {
          name: req.params.name,
          title: null,
          content: {},
          meta_description: null,
          updated_at: null,
        },
      });
    }
    const page = rows[0];
    // Try to parse JSON content
    if (typeof page.content === 'string') {
      try {
        page.content = JSON.parse(page.content);
      } catch (e) {
        // content stays as string if not valid JSON
      }
    }
    res.json({ success: true, page });
  } catch (err) {
    console.error('GetPage error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

const updatePageByName = async (req, res) => {
  const { title, content, meta_description } = req.body;

  try {
    const [existing] = await pool.query('SELECT * FROM pages WHERE name = ?', [req.params.name]);
    const contentStr = typeof content === 'object' ? JSON.stringify(content) : content;
    if (existing.length === 0) {
      await pool.query(
        'INSERT INTO pages (name, title, content, meta_description) VALUES (?, ?, ?, ?)',
        [req.params.name, title || req.params.name, contentStr || '{}', meta_description || null]
      );
    } else {
      await pool.query(
        'UPDATE pages SET title = ?, content = ?, meta_description = ? WHERE name = ?',
        [
          title || existing[0].title,
          contentStr || existing[0].content,
          meta_description || existing[0].meta_description,
          req.params.name,
        ]
      );
    }

    const [updated] = await pool.query('SELECT * FROM pages WHERE name = ?', [req.params.name]);
    const page = updated[0];
    try { page.content = JSON.parse(page.content); } catch (e) {}

    res.json({ success: true, message: 'Page updated successfully.', page });
  } catch (err) {
    console.error('UpdatePage error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

const getAllPages = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT id, name, title, meta_description, updated_at FROM pages');
    res.json({ success: true, pages: rows });
  } catch (err) {
    console.error('GetAllPages error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = { getPageByName, updatePageByName, getAllPages };
