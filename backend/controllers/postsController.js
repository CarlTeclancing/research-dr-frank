const { pool } = require('../config/db');

const getAllPosts = async (req, res) => {
  try {
    const { status, category, limit, offset } = req.query;
    let query = `
      SELECT p.*, u.name as author_name 
      FROM posts p 
      LEFT JOIN users u ON p.author_id = u.id
    `;
    const params = [];
    const conditions = [];

    if (status) { conditions.push('p.status = ?'); params.push(status); }
    if (category) { conditions.push('p.category = ?'); params.push(category); }
    if (conditions.length) query += ' WHERE ' + conditions.join(' AND ');
    
    query += ' ORDER BY p.created_at DESC';
    if (limit) { query += ' LIMIT ?'; params.push(parseInt(limit)); }
    if (offset) { query += ' OFFSET ?'; params.push(parseInt(offset)); }

    const [rows] = await pool.query(query, params);
    let countQuery = 'SELECT COUNT(*) as total FROM posts p';
    const countParams = [];

    if (status) { countParams.push(status); }
    if (category) { countParams.push(category); }
    if (conditions.length) countQuery += ' WHERE ' + conditions.join(' AND ');

    const [countRows] = await pool.query(countQuery, countParams);
    
    res.json({ success: true, posts: rows, total: countRows[0].total });
  } catch (err) {
    console.error('GetAllPosts error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

const getPostById = async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT p.*, u.name as author_name FROM posts p LEFT JOIN users u ON p.author_id = u.id WHERE p.id = ?',
      [req.params.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Post not found.' });
    }
    res.json({ success: true, post: rows[0] });
  } catch (err) {
    console.error('GetPostById error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

const createPost = async (req, res) => {
  const { title, content, excerpt, image, category, status } = req.body;

  if (!title || !content) {
    return res.status(400).json({ success: false, message: 'Title and content are required.' });
  }

  try {
    const [result] = await pool.query(
      'INSERT INTO posts (title, content, excerpt, image, category, status, author_id) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [title, content, excerpt || '', image || null, category || 'General', status || 'published', req.user.id]
    );
    const [rows] = await pool.query('SELECT * FROM posts WHERE id = ?', [result.insertId]);
    res.status(201).json({ success: true, message: 'Post created successfully.', post: rows[0] });
  } catch (err) {
    console.error('CreatePost error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

const updatePost = async (req, res) => {
  const { title, content, excerpt, image, category, status } = req.body;

  try {
    const [existing] = await pool.query('SELECT * FROM posts WHERE id = ?', [req.params.id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Post not found.' });
    }

    await pool.query(
      'UPDATE posts SET title = ?, content = ?, excerpt = ?, image = ?, category = ?, status = ? WHERE id = ?',
      [
        title || existing[0].title,
        content || existing[0].content,
        excerpt !== undefined ? excerpt : existing[0].excerpt,
        image !== undefined ? image : existing[0].image,
        category || existing[0].category,
        status || existing[0].status,
        req.params.id,
      ]
    );

    const [updated] = await pool.query('SELECT * FROM posts WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Post updated successfully.', post: updated[0] });
  } catch (err) {
    console.error('UpdatePost error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

const deletePost = async (req, res) => {
  try {
    const [existing] = await pool.query('SELECT * FROM posts WHERE id = ?', [req.params.id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Post not found.' });
    }
    await pool.query('DELETE FROM posts WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Post deleted successfully.' });
  } catch (err) {
    console.error('DeletePost error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = { getAllPosts, getPostById, createPost, updatePost, deletePost };
