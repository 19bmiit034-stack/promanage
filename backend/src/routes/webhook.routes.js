const express = require('express');
const router = express.Router();
const repositoryController = require('../controllers/repository.controller');

// Public route - No auth middleware
// POST /api/webhooks/github
router.post('/github', repositoryController.handleWebhook);

module.exports = router;