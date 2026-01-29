const bcrypt = require('bcryptjs');
const { User } = require('../models');
const generatePassword = require('../utils/passwordGenerator');
const sendEmail = require('../utils/emailService');
const { userInviteEmail } = require('../utils/emailTemplates');

exports.createUser = async (req, res) => {
  try {
    const { name, email, role } = req.body;

    // Industry Standard: System-level roles are simplified to ADMIN or USER
    if (!['ADMIN', 'USER'].includes(role)) {
      return res.status(400).json({ message: 'Invalid system role. Use ADMIN or USER.' });
    }

    const exists = await User.findOne({ where: { email } });
    if (exists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const tempPassword = generatePassword();
    const hashedPassword = await bcrypt.hash(tempPassword, 10);

    const user = await User.create({
      name,
      email,
      role, // System-level role
      password: hashedPassword,
      forcePasswordChange: true
    });

    await sendEmail({
      to: email,
      subject: 'You are invited to ProManage',
      html: userInviteEmail({
        name,
        email,
        password: tempPassword
      })
    });

    res.status(201).json({
      message: 'User created and invitation sent',
      user: { id: user.id, name, email, role }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateUserRole = async (req, res) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;

    // Ensure system-level role updates follow the new schema
    if (!['ADMIN', 'USER'].includes(role)) {
      return res.status(400).json({ message: 'Invalid system role' });
    }

    if (req.user.id === Number(userId)) {
      return res.status(400).json({ message: 'Cannot change your own role' });
    }

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    await user.update({ role });

    res.json({ message: 'System role updated successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};