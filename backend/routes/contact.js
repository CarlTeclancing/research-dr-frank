const express = require('express');
const router = express.Router();
const {
  createContactMessage,
  getContactMessages,
  updateContactMessageStatus,
  deleteContactMessage,
} = require('../controllers/contactController');
const authMiddleware = require('../middleware/auth');

router.post('/', createContactMessage);
router.get('/', authMiddleware, getContactMessages);
router.put('/:id/status', authMiddleware, updateContactMessageStatus);
router.delete('/:id', authMiddleware, deleteContactMessage);

module.exports = router;
