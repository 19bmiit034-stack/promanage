const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const {authenticate,authorize} = require('../middlewares/auth.middleware');
const sendEmail = require("../utils/emailService")

router.post('/register',authenticate,authorize('ADMIN','PM') ,authController.register);
router.post('/login', authController.login);
router.post('/change-password', authenticate, authController.changePassword);
router.get('/search', authenticate, authController.searchUsers);

//Check Email services is working or not.
router.get('/test-email', async (req, res) => {
  await sendEmail({
    to: '19bmiit034@gmail.com',
    subject: 'Test Email',
    html: '<h1>Email Service Working 🚀</h1>'
  });
  res.send('Email sent');
});


module.exports = router;
