const express = require('express');
const router = express.Router();
const controller = require('../controllers/task.controller');
const { authenticate } = require('../auth/auth.middleware');

router.post('/:projectId/tasks',authenticate,controller.createTask);

router.get('/:projectId/tasks',authenticate,controller.getProjectTasks);

router.patch('/tasks/:taskId/status',authenticate,controller.updateTaskStatus);

module.exports = router;
