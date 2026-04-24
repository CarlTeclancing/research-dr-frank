const express = require('express');
const router = express.Router();
const {
  createContactMessage,
  getContactMessages,
  updateContactMessageStatus,
  deleteContactMessage,
} = require('../controllers/contactController');
const authMiddleware = require('../middleware/auth');
const authorizePermissions = require('../middleware/authorizePermissions');

router.post('/', createContactMessage);
router.get('/', authMiddleware, authorizePermissions('manage_messages'), getContactMessages);
router.put('/:id/status', authMiddleware, authorizePermissions('manage_messages'), updateContactMessageStatus);
router.delete('/:id', authMiddleware, authorizePermissions('manage_messages'), deleteContactMessage);

module.exports = router;
