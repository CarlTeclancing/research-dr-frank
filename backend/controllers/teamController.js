const { pool } = require('../config/db');

// Get all team members
const getTeamMembers = async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM team_members ORDER BY display_order ASC, created_at ASC'
    );
    res.json({ success: true, team: rows });
  } catch (err) {
    console.error('GetTeamMembers error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// Get single team member
const getTeamMember = async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM team_members WHERE id = ?',
      [req.params.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Team member not found.' });
    }
    res.json({ success: true, member: rows[0] });
  } catch (err) {
    console.error('GetTeamMember error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// Create team member
const createTeamMember = async (req, res) => {
  const { name, role, initials, color, image, display_order } = req.body;

  if (!name || !role || !initials) {
    return res.status(400).json({ 
      success: false, 
      message: 'Name, role, and initials are required.' 
    });
  }

  try {
    const [result] = await pool.query(
      'INSERT INTO team_members (name, role, initials, color, image, display_order) VALUES (?, ?, ?, ?, ?, ?)',
      [name, role, initials, color || '#0ea5e9', image || null, display_order || 0]
    );

    const [newMember] = await pool.query(
      'SELECT * FROM team_members WHERE id = ?',
      [result.insertId]
    );

    res.status(201).json({ 
      success: true, 
      message: 'Team member created successfully.', 
      member: newMember[0] 
    });
  } catch (err) {
    console.error('CreateTeamMember error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// Update team member
const updateTeamMember = async (req, res) => {
  const { name, role, initials, color, image, display_order } = req.body;
  const id = req.params.id;

  try {
    const [existing] = await pool.query(
      'SELECT * FROM team_members WHERE id = ?',
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Team member not found.' });
    }

    const updateData = {
      name: name !== undefined ? name : existing[0].name,
      role: role !== undefined ? role : existing[0].role,
      initials: initials !== undefined ? initials : existing[0].initials,
      color: color !== undefined ? color : existing[0].color,
      image: image !== undefined ? image : existing[0].image,
      display_order: display_order !== undefined ? display_order : existing[0].display_order,
    };

    await pool.query(
      'UPDATE team_members SET name = ?, role = ?, initials = ?, color = ?, image = ?, display_order = ? WHERE id = ?',
      [updateData.name, updateData.role, updateData.initials, updateData.color, updateData.image, updateData.display_order, id]
    );

    const [updated] = await pool.query(
      'SELECT * FROM team_members WHERE id = ?',
      [id]
    );

    res.json({ 
      success: true, 
      message: 'Team member updated successfully.', 
      member: updated[0] 
    });
  } catch (err) {
    console.error('UpdateTeamMember error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// Delete team member
const deleteTeamMember = async (req, res) => {
  const id = req.params.id;

  try {
    const [existing] = await pool.query(
      'SELECT * FROM team_members WHERE id = ?',
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Team member not found.' });
    }

    await pool.query('DELETE FROM team_members WHERE id = ?', [id]);

    res.json({ 
      success: true, 
      message: 'Team member deleted successfully.' 
    });
  } catch (err) {
    console.error('DeleteTeamMember error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = {
  getTeamMembers,
  getTeamMember,
  createTeamMember,
  updateTeamMember,
  deleteTeamMember,
};
