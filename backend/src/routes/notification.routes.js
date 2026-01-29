const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notification.controller')
const { authenticate } = require('../middlewares/auth.middleware')

router.get(
  '/notifications',
  authenticate,
  notificationController.getMyNotifications
);

router.patch(
  '/notifications/:id/read',
  authenticate,
  notificationController.markAsRead
);
module.exports = router;