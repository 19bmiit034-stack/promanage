const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notification.controller')
const { authenticate } = require('../middlewares/auth.middleware')

router.get(
  '/notifications',
  authenticate,
  notificationController.getNotifications
);

router.patch(
  '/notifications/:id/read',
  authenticate,
  notificationController.markAsRead
);

router.get('/unread-count', authenticate, notificationController.getUnreadCount);
module.exports = router;