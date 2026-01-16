const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../auth/auth.middleware');

router.get('/admin-only',authenticate,authorize(['ADMIN']),(req, res) => {
        res.json({ message: 'Welcome Admin' });
    }
);

router.get('/user',authenticate,(req, res) => {
        res.json({
            message: 'Welcome User',
            user: req.user
        });
    }
);

module.exports = router;
