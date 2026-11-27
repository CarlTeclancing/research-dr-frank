const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/auth');
const authorizePermissions = require('../middleware/authorizePermissions');
const upload = require('../middleware/upload');

const {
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

  getAdminEventImages,
  uploadEventImages,
  updateActivityImage,
  deleteActivityImage,
  reorderActivityImages,
  uploadActivityCover,
} = require('../controllers/activitiesController');

const manageActivities = [
  authMiddleware,
  authorizePermissions('manage_activities'),
];

// ============================================
// PUBLIC ROUTES
// ============================================

router.get('/categories', getCategories);

router.get('/events/upcoming', getUpcomingEvents);

router.get('/events', getPublicEvents);

router.get('/events/:slug', getEventBySlug);

// ============================================
// PROTECTED ADMIN ROUTES
// ============================================

router.get('/admin/events', ...manageActivities, getAdminEvents);

router.post('/admin/events', ...manageActivities, createEvent);

router.put('/admin/events/:id', ...manageActivities, updateEvent);

router.delete('/admin/events/:id', ...manageActivities, deleteEvent);

router.post('/admin/categories', ...manageActivities, createCategory);

router.put('/admin/categories/:id', ...manageActivities, updateCategory);

router.delete('/admin/categories/:id', ...manageActivities, deleteCategory);


// ============================================
// ACTIVITY PHOTOGRAPH MANAGEMENT
// ============================================

// Retrieve photographs belonging to an event
router.get(
  '/admin/events/:id/images',
  ...manageActivities,
  getAdminEventImages
);

// Upload multiple photographs
router.post(
  '/admin/events/:id/images',
  ...manageActivities,
  upload.array('images', 20),
  uploadEventImages
);

// Update photograph information
router.put(
  '/admin/images/:imageId',
  ...manageActivities,
  updateActivityImage
);

// Delete a photograph
router.delete(
  '/admin/images/:imageId',
  ...manageActivities,
  deleteActivityImage
);

// Reorder photographs
router.put(
  '/admin/events/:id/images/reorder',
  ...manageActivities,
  reorderActivityImages
);

// Upload or replace event cover
router.put(
  '/admin/events/:id/cover',
  ...manageActivities,
  upload.single('image'),
  uploadActivityCover
);

module.exports = router;
