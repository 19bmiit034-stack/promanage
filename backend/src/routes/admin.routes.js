const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin.controller');
const { authenticate, authorize } = require('../middlewares/auth.middleware');

router.post(
  '/users',
  authenticate,
  authorize('ADMIN'),
  adminController.createUser
);

router.patch(
  '/users/:userId/role',
  authenticate,
  authorize('ADMIN'),
  adminController.updateUserRole
);

module.exports = router;
