const { TaskAttachment, Task, ProjectMember, ActivityLog, User } = require('../models');
const sendNotification = require('../utils/notificationService');

/**
 * ADD ATTACHMENT TO TASK
 * Allowed: Any project member
 * File upload assumed via multer (req.file)
 */
exports.addAttachment = async (req, res) => {
  try {
    const { taskId } = req.params;

    if (!req.file) {
      return res.status(400).json({ message: 'File is required' });
    }

    const task = await Task.findByPk(taskId);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const member = await ProjectMember.findOne({
      where: { projectId: task.projectId, userId: req.user.id }
    });

    if (!member) {
      return res.status(403).json({ message: 'Not a project member' });
    }

    const attachment = await TaskAttachment.create({
      taskId,
      uploadedBy: req.user.id,
      fileUrl: req.file.path // or req.file.location (S3)
    });

    await ActivityLog.create({
      projectId: task.projectId,
      userId: req.user.id,
      action: 'TASK_ATTACHMENT_ADDED',
      message: `Attachment added to task "${task.title}"`
    });

    // Notify assignee
    if (task.assigneeId && task.assigneeId !== req.user.id) {
      await sendNotification({
        userId: task.assigneeId,
        projectId: task.projectId,
        title: 'New Attachment Added',
        message: `New attachment added to task "${task.title}"`
      });
    }

    res.status(201).json(attachment);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * GET TASK ATTACHMENTS
 * Allowed: Any project member
 */
exports.getTaskAttachments = async (req, res) => {
  try {
    const { taskId } = req.params;

    const task = await Task.findByPk(taskId);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const member = await ProjectMember.findOne({
      where: { projectId: task.projectId, userId: req.user.id }
    });

    if (!member) {
      return res.status(403).json({ message: 'Not a project member' });
    }

    const attachments = await TaskAttachment.findAll({
      where: { taskId },
      include: [
        {
          model: User,
          as: 'uploader',
          attributes: ['id', 'name']
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json(attachments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * DELETE ATTACHMENT
 * Allowed: Uploaded user OR PROJECT_MANAGER
 */
exports.deleteAttachment = async (req, res) => {
  try {
    const { attachmentId } = req.params;

    const attachment = await TaskAttachment.findByPk(attachmentId);
    if (!attachment) {
      return res.status(404).json({ message: 'Attachment not found' });
    }

    const task = await Task.findByPk(attachment.taskId);

    const member = await ProjectMember.findOne({
      where: { projectId: task.projectId, userId: req.user.id }
    });

    if (
      attachment.uploadedBy !== req.user.id &&
      (!member || member.role !== 'PROJECT_MANAGER')
    ) {
      return res.status(403).json({ message: 'Not allowed to delete attachment' });
    }

    await attachment.destroy();

    await ActivityLog.create({
      projectId: task.projectId,
      userId: req.user.id,
      action: 'TASK_ATTACHMENT_DELETED',
      message: `Attachment deleted from task "${task.title}"`
    });

    res.json({ message: 'Attachment deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};