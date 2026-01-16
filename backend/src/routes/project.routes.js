const express = require('express');
const router = express.Router();
const projectController = require('../controllers/project.controller');
const { authenticate } = require('../auth/auth.middleware');

router.post('/', authenticate, projectController.createProject);
router.get('/my-projects', authenticate, projectController.getMyProjects);

module.exports = router;
