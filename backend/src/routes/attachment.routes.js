const express = require('express');
const router = express.Router();
const controller = require('../controllers/taskAttachment.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { isProjectMember } = require('../middlewares/projectAuth')
const upload = require('../config/multer');
const { resolveProjectFromTask } = require('../middlewares/projectResolver');

router.post(
  '/tasks/:taskId/attachments',
  authenticate,
  resolveProjectFromTask,
  isProjectMember,
  upload.single('file'),
  controller.addAttachment
);

module.exports = router;