const { Notification } = require('../models');

const sendNotification = async ({
  userId,
  projectId,
  title,
  message,
  io 
}) => {
  try {
    // 1. Save to DB
    const notification = await Notification.create({
      userId,
      projectId,
      title,
      message,
      isRead: false
    });

    // 2. Emit Real-Time Event to specific user
    if (io) {
      io.to(`user_${userId}`).emit('notification_received', notification);
      console.log(`Notification sent to user_${userId}`);
    }

    return notification;
  } catch (err) {
    console.error('Notification failed:', err.message);
  }
};

module.exports = sendNotification;