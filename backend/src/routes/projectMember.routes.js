const express = require('express');
const router = express.Router();
const controller = require('../controllers/projectMember.controller');
const { authenticate } = require('../auth/auth.middleware');
const { isProjectManagerOrAdmin } = require('../utils/projectAuth');

router.post(
  '/:projectId/members',
  authenticate,
  isProjectManagerOrAdmin,
  controller.addMember
);

module.exports = router;
