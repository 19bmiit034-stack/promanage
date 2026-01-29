const { Notification } = require('../models');

const sendNotification = async ({
  userId,
  projectId,
  title,
  message
}) => {
  try {
    await Notification.create({
      userId,
      projectId,
      title,
      message
    });
  } catch (err) {
    console.error('Notification failed:', err.message);
  }
};

module.exports = sendNotification;
