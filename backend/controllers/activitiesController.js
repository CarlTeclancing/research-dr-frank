const { pool } = require('../config/db');
const {
  isCloudinaryConfigured,
  uploadToCloudinary,
  deleteFromCloudinary,
  cloudinaryFolders,
} = require('../services/cloudinaryUpload');

const fs = require('fs/promises');

// ============================================
// HELPERS
// ============================================

const slugify = (value) => {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

const getDoualaDateTime = () => {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Douala',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date());

  const values = {};

  parts.forEach(({ type, value }) => {
    values[type] = value;
  });

  return `${values.year}-${values.month}-${values.day} ${values.hour}:${values.minute}:${values.second}`;
};

const isValidDate = (value) =>
  typeof value === 'string' &&
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  !Number.isNaN(Date.parse(`${value}T00:00:00Z`)) &&
  new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) === value;

const isValidTime = (value) =>
  value === null ||
  value === undefined ||
  /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(value);

const parsePagination = (query) => {
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || 12, 1), 100);

  const offset = Math.max(parseInt(query.offset, 10) || 0, 0);

  return { limit, offset };
};

const validateExternalUrl = (value) => {
  if (!value) return true;

  try {
    const parsed = new URL(value);
    return ['http:', 'https:'].includes(parsed.protocol);
  } catch {
    return false;
  }
};

const generateUniqueSlug = async (table, value, excludeId = null) => {
  const allowedTables = ['activity_events', 'activity_categories'];

  if (!allowedTables.includes(table)) {
    throw new Error('Invalid table.');
  }

  const baseSlug = slugify(value) || 'activity';
  let slug = baseSlug;
  let counter = 1;

  while (true) {
    let query = `SELECT id FROM ${table} WHERE slug = ?`;
    const params = [slug];

    if (excludeId !== null) {
      query += ' AND id != ?';
      params.push(excludeId);
    }

    const [rows] = await pool.query(query, params);

    if (rows.length === 0) return slug;

    counter += 1;
    slug = `${baseSlug}-${counter}`;
  }
};

const getEventImages = async (eventId) => {
  const [images] = await pool.query(
    `SELECT id, event_id, image_url, caption, alt_text,
            display_order, created_at
     FROM activity_images
     WHERE event_id = ?
     ORDER BY display_order ASC, id ASC`,
    [eventId],
  );

  return images;
};

const validateCategory = async (categoryId) => {
  if (categoryId === null || categoryId === undefined || categoryId === '') {
    return true;
  }

  if (!Number.isInteger(Number(categoryId)) || Number(categoryId) <= 0) {
    return false;
  }

  const [rows] = await pool.query(
    'SELECT id FROM activity_categories WHERE id = ?',
    [categoryId],
  );

  return rows.length > 0;
};

// ============================================
// PUBLIC EVENT OPERATIONS
// ============================================

// GET /activities/events
// Returns published completed activities.

const getPublicEvents = async (req, res) => {
  try {
    const { search, category, year, sort = 'newest' } = req.query;

    const { limit, offset } = parsePagination(req.query);
    const now = getDoualaDateTime();

    const conditions = [
      'e.status = ?',
      `TIMESTAMP(e.event_date, COALESCE(e.event_time, '23:59:59')) <= ?`,
    ];

    const params = ['published', now];

    if (search) {
      conditions.push(
        '(e.title LIKE ? OR e.description LIKE ? OR e.location LIKE ?)',
      );

      const term = `%${search}%`;
      params.push(term, term, term);
    }

    if (category) {
      conditions.push('e.category_id = ?');
      params.push(category);
    }

    if (year) {
      const parsedYear = Number(year);

      if (
        !Number.isInteger(parsedYear) ||
        parsedYear < 1900 ||
        parsedYear > 9999
      ) {
        return res.status(400).json({
          success: false,
          message: 'Invalid year.',
        });
      }

      conditions.push('YEAR(e.event_date) = ?');
      params.push(parsedYear);
    }

    const orderBy =
      sort === 'oldest'
        ? 'e.event_date ASC, e.id ASC'
        : 'e.event_date DESC, e.id DESC';

    const whereClause = conditions.join(' AND ');

    const query = `
      SELECT
        e.*,
        c.name AS category_name,
        (
          SELECT COUNT(*)
          FROM activity_images ai
          WHERE ai.event_id = e.id
        ) AS image_count
      FROM activity_events e
      LEFT JOIN activity_categories c
        ON c.id = e.category_id
      WHERE ${whereClause}
      ORDER BY ${orderBy}
      LIMIT ? OFFSET ?
    `;

    const [events] = await pool.query(query, [...params, limit, offset]);

    const [countRows] = await pool.query(
      `SELECT COUNT(*) AS total
       FROM activity_events e
       WHERE ${whereClause}`,
      params,
    );

    res.json({
      success: true,
      events,
      total: countRows[0].total,
      limit,
      offset,
    });
  } catch (error) {
    console.error('GetPublicEvents error:', error);

    res.status(500).json({
      success: false,
      message: 'Unable to retrieve activities.',
    });
  }
};

// GET /activities/events/upcoming

const getUpcomingEvents = async (req, res) => {
  try {
    const now = getDoualaDateTime();
    const { limit, offset } = parsePagination(req.query);

    const [events] = await pool.query(
      `
      SELECT
        e.*,
        c.name AS category_name,
        (
          SELECT COUNT(*)
          FROM activity_images ai
          WHERE ai.event_id = e.id
        ) AS image_count
      FROM activity_events e
      LEFT JOIN activity_categories c
        ON c.id = e.category_id
      WHERE
        e.status = 'published'
        AND TIMESTAMP(
          e.event_date,
          COALESCE(e.event_time, '23:59:59')
        ) > ?
      ORDER BY e.event_date ASC, e.event_time ASC, e.id ASC
      LIMIT ? OFFSET ?
      `,
      [now, limit, offset],
    );

    const [countRows] = await pool.query(
      `
      SELECT COUNT(*) AS total
      FROM activity_events
      WHERE
        status = 'published'
        AND TIMESTAMP(
          event_date,
          COALESCE(event_time, '23:59:59')
        ) > ?
      `,
      [now],
    );

    res.json({
      success: true,
      events,
      total: countRows[0].total,
      limit,
      offset,
    });
  } catch (error) {
    console.error('GetUpcomingEvents error:', error);

    res.status(500).json({
      success: false,
      message: 'Unable to retrieve upcoming events.',
    });
  }
};

// GET /activities/events/:slug

const getEventBySlug = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `
      SELECT
        e.*,
        c.name AS category_name
      FROM activity_events e
      LEFT JOIN activity_categories c
        ON c.id = e.category_id
      WHERE e.slug = ? AND e.status = 'published'
      LIMIT 1
      `,
      [req.params.slug],
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Activity not found.',
      });
    }

    const event = rows[0];
    event.images = await getEventImages(event.id);

    res.json({
      success: true,
      event,
    });
  } catch (error) {
    console.error('GetEventBySlug error:', error);

    res.status(500).json({
      success: false,
      message: 'Unable to retrieve activity.',
    });
  }
};


// ============================================
// ACTIVITY IMAGE HELPERS
// ============================================

const validateId = (value) => {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
};

const removeTemporaryFiles = async (files = []) => {
  for (const file of files) {
    if (file.path) {
      try {
        await fs.unlink(file.path);
      } catch (error) {
        if (error.code !== 'ENOENT') {
          console.error('Temporary file cleanup failed:', error.message);
        }
      }
    }
  }
};

const getEventForImageManagement = async (eventId) => {
  const [events] = await pool.query(
    'SELECT id, slug FROM activity_events WHERE id = ?',
    [eventId]
  );

  return events[0] || null;
};


// ============================================
// ADMIN EVENT OPERATIONS
// ============================================

// GET /activities/admin/events

const getAdminEvents = async (req, res) => {
  try {
    const { status, category, search, year, sort = 'newest' } = req.query;

    const { limit, offset } = parsePagination(req.query);

    const conditions = [];
    const params = [];

    if (status) {
      if (!['draft', 'published'].includes(status)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid event status.',
        });
      }

      conditions.push('e.status = ?');
      params.push(status);
    }

    if (category) {
      conditions.push('e.category_id = ?');
      params.push(category);
    }

    if (search) {
      conditions.push(
        '(e.title LIKE ? OR e.description LIKE ? OR e.location LIKE ?)',
      );

      const term = `%${search}%`;
      params.push(term, term, term);
    }

    if (year) {
      const parsedYear = Number(year);

      if (
        !Number.isInteger(parsedYear) ||
        parsedYear < 1900 ||
        parsedYear > 9999
      ) {
        return res.status(400).json({
          success: false,
          message: 'Invalid year.',
        });
      }

      conditions.push('YEAR(e.event_date) = ?');
      params.push(parsedYear);
    }

    const whereClause = conditions.length
      ? `WHERE ${conditions.join(' AND ')}`
      : '';

    const orderBy =
      sort === 'oldest'
        ? 'e.event_date ASC, e.id ASC'
        : 'e.event_date DESC, e.id DESC';

    const [events] = await pool.query(
      `
      SELECT
        e.*,
        c.name AS category_name,
        (
          SELECT COUNT(*)
          FROM activity_images ai
          WHERE ai.event_id = e.id
        ) AS image_count
      FROM activity_events e
      LEFT JOIN activity_categories c
        ON c.id = e.category_id
      ${whereClause}
      ORDER BY ${orderBy}
      LIMIT ? OFFSET ?
      `,
      [...params, limit, offset],
    );

    const [countRows] = await pool.query(
      `SELECT COUNT(*) AS total
       FROM activity_events e
       ${whereClause}`,
      params,
    );

    res.json({
      success: true,
      events,
      total: countRows[0].total,
      limit,
      offset,
    });
  } catch (error) {
    console.error('GetAdminEvents error:', error);

    res.status(500).json({
      success: false,
      message: 'Unable to retrieve events.',
    });
  }
};

// POST /activities/admin/events

const createEvent = async (req, res) => {
  try {
    const {
      title,
      description,
      category_id,
      event_date,
      event_time,
      location,
      status,
      is_featured,
      external_url,
    } = req.body;

    if (
      !title ||
      !String(title).trim() ||
      !description ||
      !String(description).trim()
    ) {
      return res.status(400).json({
        success: false,
        message: 'Event title and description are required.',
      });
    }

    if (!isValidDate(event_date)) {
      return res.status(400).json({
        success: false,
        message: 'A valid event date is required (YYYY-MM-DD).',
      });
    }

    if (!isValidTime(event_time)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid event time.',
      });
    }

    if (!['draft', 'published', undefined].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be draft or published.',
      });
    }

    if (!validateExternalUrl(external_url)) {
      return res.status(400).json({
        success: false,
        message: 'External URL must be a valid HTTP or HTTPS URL.',
      });
    }

    if (!(await validateCategory(category_id))) {
      return res.status(400).json({
        success: false,
        message: 'Selected category does not exist.',
      });
    }

    const slug = await generateUniqueSlug('activity_events', title);

    const [result] = await pool.query(
      `
      INSERT INTO activity_events (
        category_id,
        title,
        slug,
        description,
        event_date,
        event_time,
        location,
        status,
        is_featured,
        external_url
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        category_id || null,
        String(title).trim(),
        slug,
        String(description).trim(),
        event_date,
        event_time || null,
        location ? String(location).trim() : null,
        status || 'draft',
        is_featured ? 1 : 0,
        external_url || null,
      ],
    );

    const [rows] = await pool.query(
      'SELECT * FROM activity_events WHERE id = ?',
      [result.insertId],
    );

    res.status(201).json({
      success: true,
      message: 'Event created successfully.',
      event: rows[0],
    });
  } catch (error) {
    console.error('CreateEvent error:', error);

    res.status(500).json({
      success: false,
      message: 'Unable to create event.',
    });
  }
};

// PUT /activities/admin/events/:id

const updateEvent = async (req, res) => {
  try {
    const eventId = Number(req.params.id);

    if (!Number.isInteger(eventId) || eventId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid event ID.',
      });
    }

    const [existingRows] = await pool.query(
      'SELECT * FROM activity_events WHERE id = ?',
      [eventId],
    );

    if (existingRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Event not found.',
      });
    }

    const existing = existingRows[0];
    const body = req.body;

    const title =
      body.title !== undefined ? String(body.title).trim() : existing.title;

    const description =
      body.description !== undefined
        ? String(body.description).trim()
        : existing.description;

    const eventDate =
      body.event_date !== undefined ? body.event_date : existing.event_date;

    const eventTime =
      body.event_time !== undefined ? body.event_time : existing.event_time;

    const categoryId =
      body.category_id !== undefined ? body.category_id : existing.category_id;

    const status = body.status !== undefined ? body.status : existing.status;

    const location =
      body.location !== undefined ? body.location : existing.location;

    const isFeatured =
      body.is_featured !== undefined ? body.is_featured : existing.is_featured;

    const externalUrl =
      body.external_url !== undefined
        ? body.external_url
        : existing.external_url;

    if (!title || !description) {
      return res.status(400).json({
        success: false,
        message: 'Event title and description cannot be empty.',
      });
    }

    if (!isValidDate(eventDate) || !isValidTime(eventTime)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid event date or time.',
      });
    }

    if (!['draft', 'published'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be draft or published.',
      });
    }

    if (!validateExternalUrl(externalUrl)) {
      return res.status(400).json({
        success: false,
        message: 'External URL must be a valid HTTP or HTTPS URL.',
      });
    }

    if (!(await validateCategory(categoryId))) {
      return res.status(400).json({
        success: false,
        message: 'Selected category does not exist.',
      });
    }

    const slug =
      body.title !== undefined
        ? await generateUniqueSlug('activity_events', title, eventId)
        : existing.slug;

    await pool.query(
      `
      UPDATE activity_events
      SET
        category_id = ?,
        title = ?,
        slug = ?,
        description = ?,
        event_date = ?,
        event_time = ?,
        location = ?,
        status = ?,
        is_featured = ?,
        external_url = ?
      WHERE id = ?
      `,
      [
        categoryId || null,
        title,
        slug,
        description,
        eventDate,
        eventTime || null,
        location ? String(location).trim() : null,
        status,
        isFeatured ? 1 : 0,
        externalUrl || null,
        eventId,
      ],
    );

    const [updatedRows] = await pool.query(
      'SELECT * FROM activity_events WHERE id = ?',
      [eventId],
    );

    res.json({
      success: true,
      message: 'Event updated successfully.',
      event: updatedRows[0],
    });
  } catch (error) {
    console.error('UpdateEvent error:', error);

    res.status(500).json({
      success: false,
      message: 'Unable to update event.',
    });
  }
};

// DELETE /activities/admin/events/:id

const deleteEvent = async (req, res) => {
  let connection;

  try {
    const eventId = validateId(req.params.id);

    if (!eventId) {
      return res.status(400).json({
        success: false,
        message: 'Invalid event ID.',
      });
    }

    connection = await pool.getConnection();
    await connection.beginTransaction();

    // Retrieve the event and its cover image.
    const [events] = await connection.query(
      `SELECT id, title, cover_image_public_id
       FROM activity_events
       WHERE id = ?
       FOR UPDATE`,
      [eventId]
    );

    if (events.length === 0) {
      await connection.rollback();

      return res.status(404).json({
        success: false,
        message: 'Event not found.',
      });
    }

    const event = events[0];

    // Retrieve all gallery photographs belonging to this event.
    const [images] = await connection.query(
      `SELECT public_id
       FROM activity_images
       WHERE event_id = ?`,
      [eventId]
    );

    // Collect all Cloudinary assets.
    const publicIds = [
      event.cover_image_public_id,
      ...images.map((image) => image.public_id),
    ].filter(Boolean);

    // Do not delete database records if Cloudinary assets
    // cannot currently be managed.
    if (publicIds.length > 0 && !isCloudinaryConfigured()) {
      await connection.rollback();

      return res.status(503).json({
        success: false,
        message: 'Cloudinary must be configured before deleting this event.',
      });
    }

    // Delete gallery records first to avoid foreign-key conflicts.
    await connection.query(
      'DELETE FROM activity_images WHERE event_id = ?',
      [eventId]
    );

    // Delete the event.
    await connection.query(
      'DELETE FROM activity_events WHERE id = ?',
      [eventId]
    );

    await connection.commit();

    // Remove associated Cloudinary assets after the database commit.
    let cleanupFailed = false;

    for (const publicId of [...new Set(publicIds)]) {
      try {
        await deleteFromCloudinary(publicId, 'image');
      } catch (cleanupError) {
        cleanupFailed = true;

        console.error(
          'Event image cleanup failed:',
          publicId,
          cleanupError.message
        );
      }
    }

    return res.json({
      success: true,
      message: cleanupFailed
        ? 'Event deleted, but some photographs could not be removed from Cloudinary.'
        : 'Event and its photographs deleted successfully.',
      cleanupPending: cleanupFailed,
    });

  } catch (error) {
    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error('Event deletion rollback failed:', rollbackError);
      }
    }

    console.error('DeleteEvent error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to delete event.',
    });

  } finally {
    if (connection) {
      connection.release();
    }
  }
};


// ============================================
// ACTIVITY IMAGE OPERATIONS
// ============================================

// GET /activities/admin/events/:id/images

const getAdminEventImages = async (req, res) => {
  try {
    const eventId = validateId(req.params.id);

    if (!eventId) {
      return res.status(400).json({
        success: false,
        message: 'Invalid event ID.',
      });
    }

    const event = await getEventForImageManagement(eventId);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found.',
      });
    }

    const [images] = await pool.query(
      `SELECT
         id,
         event_id,
         image_url,
         public_id,
         caption,
         alt_text,
         display_order,
         created_at,
         updated_at
       FROM activity_images
       WHERE event_id = ?
       ORDER BY display_order ASC, id ASC`,
      [eventId]
    );

    return res.json({
      success: true,
      images,
    });
  } catch (error) {
    console.error('GetAdminEventImages error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve event photographs.',
    });
  }
};


// POST /activities/admin/events/:id/images

const uploadEventImages = async (req, res) => {
  const files = req.files || [];
  const uploadedAssets = [];

  let connection;

  try {
    const eventId = validateId(req.params.id);

    if (!eventId) {
      return res.status(400).json({
        success: false,
        message: 'Invalid event ID.',
      });
    }

    if (files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Select at least one photograph.',
      });
    }

    if (!isCloudinaryConfigured()) {
      return res.status(503).json({
        success: false,
        message: 'Cloudinary is not configured.',
      });
    }

    const event = await getEventForImageManagement(eventId);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found.',
      });
    }

    // Upload photographs to the event-specific Cloudinary folder.
    for (const file of files) {
      const asset = await uploadToCloudinary(file, {
        resourceType: 'image',
        folder: `${cloudinaryFolders.activities}/event-${eventId}`,
        fallbackName: 'activity',
      });

      uploadedAssets.push({
        ...asset,
        caption: null,
        alt_text: null,
      });
    }

    // Save all uploaded photographs in MySQL.
    connection = await pool.getConnection();
    await connection.beginTransaction();

    const [existingRows] = await connection.query(
      `SELECT COALESCE(MAX(display_order), -1) AS last_order
       FROM activity_images
       WHERE event_id = ?`,
      [eventId]
    );

    let displayOrder = Number(existingRows[0].last_order) + 1;

    for (const asset of uploadedAssets) {
      await connection.query(
        `INSERT INTO activity_images (
          event_id,
          image_url,
          public_id,
          caption,
          alt_text,
          display_order
        )
        VALUES (?, ?, ?, ?, ?, ?)`,
        [
          eventId,
          asset.url,
          asset.publicId,
          asset.caption,
          asset.alt_text,
          displayOrder++,
        ]
      );
    }

    await connection.commit();

    const [images] = await pool.query(
      `SELECT
         id,
         event_id,
         image_url,
         public_id,
         caption,
         alt_text,
         display_order,
         created_at
       FROM activity_images
       WHERE event_id = ?
       ORDER BY display_order ASC, id ASC`,
      [eventId]
    );

    return res.status(201).json({
      success: true,
      message: 'Photographs uploaded successfully.',
      images,
    });
  } catch (error) {
    console.error('UploadEventImages error:', error);

    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error('Image transaction rollback failed:', rollbackError);
      }
    }

    // Remove Cloudinary assets if the database operation failed.
    for (const asset of uploadedAssets) {
      try {
        await deleteFromCloudinary(asset.publicId, 'image');
      } catch (cleanupError) {
        console.error(
          'Cloudinary cleanup failed:',
          asset.publicId,
          cleanupError.message
        );
      }
    }

    return res.status(500).json({
      success: false,
      message: 'Unable to upload event photographs.',
    });
  } finally {
    if (connection) {
      connection.release();
    }

    await removeTemporaryFiles(files);
  }
};


// PUT /activities/admin/images/:imageId

const updateActivityImage = async (req, res) => {
  try {
    const imageId = validateId(req.params.imageId);

    if (!imageId) {
      return res.status(400).json({
        success: false,
        message: 'Invalid photograph ID.',
      });
    }

    const { caption, alt_text, display_order } = req.body;

    const [existing] = await pool.query(
      'SELECT * FROM activity_images WHERE id = ?',
      [imageId]
    );

    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Photograph not found.',
      });
    }

    const image = existing[0];

    const newCaption =
      caption !== undefined ? caption : image.caption;

    const newAltText =
      alt_text !== undefined ? alt_text : image.alt_text;

    const newDisplayOrder =
      display_order !== undefined
        ? Number(display_order)
        : image.display_order;

    if (
      newDisplayOrder !== null &&
      (!Number.isInteger(newDisplayOrder) || newDisplayOrder < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Display order must be a non-negative integer.',
      });
    }

    if (
      newCaption !== null &&
      typeof newCaption !== 'string'
    ) {
      return res.status(400).json({
        success: false,
        message: 'Caption must be a string or null.',
      });
    }

    if (
      newAltText !== null &&
      typeof newAltText !== 'string'
    ) {
      return res.status(400).json({
        success: false,
        message: 'Alternative text must be a string or null.',
      });
    }

    await pool.query(
      `UPDATE activity_images
       SET caption = ?,
           alt_text = ?,
           display_order = ?
       WHERE id = ?`,
      [
        newCaption,
        newAltText,
        newDisplayOrder,
        imageId,
      ]
    );

    const [updated] = await pool.query(
      'SELECT * FROM activity_images WHERE id = ?',
      [imageId]
    );

    return res.json({
      success: true,
      message: 'Photograph updated successfully.',
      image: updated[0],
    });
  } catch (error) {
    console.error('UpdateActivityImage error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to update photograph.',
    });
  }
};


// DELETE /activities/admin/images/:imageId

const deleteActivityImage = async (req, res) => {
  try {
    const imageId = validateId(req.params.imageId);

    if (!imageId) {
      return res.status(400).json({
        success: false,
        message: 'Invalid photograph ID.',
      });
    }

    const [images] = await pool.query(
      'SELECT * FROM activity_images WHERE id = ?',
      [imageId]
    );

    if (images.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Photograph not found.',
      });
    }

    const image = images[0];

    if (!isCloudinaryConfigured()) {
      return res.status(503).json({
        success: false,
        message: 'Cloudinary is not configured.',
      });
    }

    // Delete the remote asset before removing its database record.
    await deleteFromCloudinary(image.public_id, 'image');

    await pool.query(
      'DELETE FROM activity_images WHERE id = ?',
      [imageId]
    );

    return res.json({
      success: true,
      message: 'Photograph deleted successfully.',
    });
  } catch (error) {
    console.error('DeleteActivityImage error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to delete photograph.',
    });
  }
};


// PUT /activities/admin/events/:id/images/reorder

const reorderActivityImages = async (req, res) => {
  let connection;

  try {
    const eventId = validateId(req.params.id);
    const { images } = req.body;

    if (!eventId) {
      return res.status(400).json({
        success: false,
        message: 'Invalid event ID.',
      });
    }

    if (!Array.isArray(images)) {
      return res.status(400).json({
        success: false,
        message: 'Images must be supplied as an array.',
      });
    }

    const event = await getEventForImageManagement(eventId);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found.',
      });
    }

    const submittedIds = images.map((image) => Number(image.id));

    if (
      submittedIds.some(
        (id) => !Number.isInteger(id) || id <= 0
      ) ||
      new Set(submittedIds).size !== submittedIds.length
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or duplicate photograph IDs.',
      });
    }

    if (
      images.some(
        (image) =>
          !Number.isInteger(Number(image.display_order)) ||
          Number(image.display_order) < 0
      )
    ) {
      return res.status(400).json({
        success: false,
        message: 'Every photograph requires a valid display order.',
      });
    }

    connection = await pool.getConnection();
    await connection.beginTransaction();

    const [existingImages] = await connection.query(
      'SELECT id FROM activity_images WHERE event_id = ?',
      [eventId]
    );

    const existingIds = existingImages.map((image) => image.id);

    if (
      submittedIds.length !== existingIds.length ||
      !existingIds.every((id) => submittedIds.includes(id))
    ) {
      await connection.rollback();

      return res.status(400).json({
        success: false,
        message: 'The submitted photographs do not match this event.',
      });
    }

    for (const image of images) {
      await connection.query(
        `UPDATE activity_images
         SET display_order = ?
         WHERE id = ? AND event_id = ?`,
        [
          Number(image.display_order),
          Number(image.id),
          eventId,
        ]
      );
    }

    await connection.commit();

    return res.json({
      success: true,
      message: 'Photograph order updated successfully.',
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }

    console.error('ReorderActivityImages error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to reorder photographs.',
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
};


// PUT /activities/admin/events/:id/cover

const uploadActivityCover = async (req, res) => {
  let uploadedAsset = null;

  try {
    const eventId = validateId(req.params.id);

    if (!eventId) {
      return res.status(400).json({
        success: false,
        message: 'Invalid event ID.',
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Select a cover photograph.',
      });
    }

    if (!isCloudinaryConfigured()) {
      return res.status(503).json({
        success: false,
        message: 'Cloudinary is not configured.',
      });
    }

    const [events] = await pool.query(
      'SELECT * FROM activity_events WHERE id = ?',
      [eventId]
    );

    if (events.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Event not found.',
      });
    }

    const event = events[0];

    uploadedAsset = await uploadToCloudinary(req.file, {
      resourceType: 'image',
      folder: `${cloudinaryFolders.activities}/event-${eventId}`,
      fallbackName: 'cover',
    });

    await pool.query(
      `UPDATE activity_events
       SET cover_image_url = ?,
           cover_image_public_id = ?
       WHERE id = ?`,
      [
        uploadedAsset.url,
        uploadedAsset.publicId,
        eventId,
      ]
    );

    // Remove the previous cover only after the database update succeeds.
    if (event.cover_image_public_id) {
      try {
        await deleteFromCloudinary(
          event.cover_image_public_id,
          'image'
        );
      } catch (cleanupError) {
        console.error(
          'Previous cover cleanup failed:',
          cleanupError.message
        );
      }
    }

    return res.json({
      success: true,
      message: 'Event cover updated successfully.',
      cover: {
        url: uploadedAsset.url,
        public_id: uploadedAsset.publicId,
      },
    });
  } catch (error) {
    console.error('UploadActivityCover error:', error);

    if (uploadedAsset) {
      try {
        await deleteFromCloudinary(uploadedAsset.publicId, 'image');
      } catch (cleanupError) {
        console.error('New cover cleanup failed:', cleanupError.message);
      }
    }

    return res.status(500).json({
      success: false,
      message: 'Unable to update event cover.',
    });
  } finally {
    await removeTemporaryFiles(req.file ? [req.file] : []);
  }
};

// ============================================
// CATEGORY OPERATIONS
// ============================================

// GET /activities/categories

const getCategories = async (req, res) => {
  try {
    const [categories] = await pool.query(
      `
      SELECT
        c.*,
        COUNT(e.id) AS event_count
      FROM activity_categories c
      LEFT JOIN activity_events e
        ON e.category_id = c.id
      GROUP BY c.id
      ORDER BY c.name ASC
      `,
    );

    res.json({
      success: true,
      categories,
    });
  } catch (error) {
    console.error('GetCategories error:', error);

    res.status(500).json({
      success: false,
      message: 'Unable to retrieve categories.',
    });
  }
};

// POST /activities/admin/categories

const createCategory = async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name || !String(name).trim()) {
      return res.status(400).json({
        success: false,
        message: 'Category name is required.',
      });
    }

    const slug = await generateUniqueSlug('activity_categories', name);

    const [result] = await pool.query(
      `
      INSERT INTO activity_categories (name, slug, description)
      VALUES (?, ?, ?)
      `,
      [
        String(name).trim(),
        slug,
        description ? String(description).trim() : null,
      ],
    );

    const [rows] = await pool.query(
      'SELECT * FROM activity_categories WHERE id = ?',
      [result.insertId],
    );

    res.status(201).json({
      success: true,
      message: 'Category created successfully.',
      category: rows[0],
    });
  } catch (error) {
    console.error('CreateCategory error:', error);

    res.status(500).json({
      success: false,
      message: 'Unable to create category.',
    });
  }
};

// PUT /activities/admin/categories/:id

const updateCategory = async (req, res) => {
  try {
    const categoryId = Number(req.params.id);
    const { name, description } = req.body;

    if (!Number.isInteger(categoryId) || categoryId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid category ID.',
      });
    }

    if (!name || !String(name).trim()) {
      return res.status(400).json({
        success: false,
        message: 'Category name is required.',
      });
    }

    const [existing] = await pool.query(
      'SELECT id FROM activity_categories WHERE id = ?',
      [categoryId],
    );

    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Category not found.',
      });
    }

    const slug = await generateUniqueSlug(
      'activity_categories',
      name,
      categoryId,
    );

    await pool.query(
      `
      UPDATE activity_categories
      SET name = ?, slug = ?, description = ?
      WHERE id = ?
      `,
      [
        String(name).trim(),
        slug,
        description ? String(description).trim() : null,
        categoryId,
      ],
    );

    const [rows] = await pool.query(
      'SELECT * FROM activity_categories WHERE id = ?',
      [categoryId],
    );

    res.json({
      success: true,
      message: 'Category updated successfully.',
      category: rows[0],
    });
  } catch (error) {
    console.error('UpdateCategory error:', error);

    res.status(500).json({
      success: false,
      message: 'Unable to update category.',
    });
  }
};

// DELETE /activities/admin/categories/:id

const deleteCategory = async (req, res) => {
  try {
    const categoryId = Number(req.params.id);

    if (!Number.isInteger(categoryId) || categoryId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid category ID.',
      });
    }

    const [existing] = await pool.query(
      'SELECT id FROM activity_categories WHERE id = ?',
      [categoryId],
    );

    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Category not found.',
      });
    }

    // Events are preserved. Their category_id becomes NULL.
    await pool.query('DELETE FROM activity_categories WHERE id = ?', [
      categoryId,
    ]);

    res.json({
      success: true,
      message: 'Category deleted successfully.',
    });
  } catch (error) {
    console.error('DeleteCategory error:', error);

    res.status(500).json({
      success: false,
      message: 'Unable to delete category.',
    });
  }
};

module.exports = {
  getPublicEvents,
  getUpcomingEvents,
  getEventBySlug,

  getAdminEvents,
  createEvent,
  updateEvent,
  deleteEvent,

  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,

  // Activity image operations
  getAdminEventImages,
  uploadEventImages,
  updateActivityImage,
  deleteActivityImage,
  reorderActivityImages,
  uploadActivityCover,
};