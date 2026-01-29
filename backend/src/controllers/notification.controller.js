const { Notification } = require('../models');

exports.getMyNotifications = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    const notifications = await Notification.findAll({
      where: { userId: req.user.id },
      order: [['createdAt', 'DESC']],
      limit: Number(limit),
      offset: (page - 1) * limit
    });

    res.json(notifications);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.markAsRead = async (req, res) => {
  const { id } = req.params;

  await Notification.update(
    { isRead: true },
    { where: { id, userId: req.user.id } }
  );

  res.json({ success: true });
};
