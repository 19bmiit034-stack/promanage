const { TaskComment, Task, ProjectMember, ActivityLog, User } = require('../models');
const sendNotification = require('../utils/notificationService');

/**
 * ADD COMMENT TO TASK
 * Allowed: Any project member
 */
exports.addComment = async (req, res) => {
  try {
    const { taskId } = req.params;
    const { comment } = req.body;

    if (!comment || !comment.trim()) {
      return res.status(400).json({ message: 'Comment message required' });
    }

    const task = await Task.findByPk(taskId);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // 1. Check Permissions
    const member = await ProjectMember.findOne({
      where: { projectId: task.projectId, userId: req.user.id }
    });

    if (!member) {
      return res.status(403).json({ message: 'Not a project member' });
    }

    // 2. Create the Comment
    const newComment = await TaskComment.create({
      taskId,
      userId: req.user.id,
      comment
    });

    // 3. Fetch Full Data (Need User info for the UI)
    const fullComment = await TaskComment.findByPk(newComment.id, {
      include: [{ model: User, attributes: ['id', 'name', 'role'] }]
    });

    // 4. Socket.io Emit (Real-time update)
    const io = req.app.get('io');
    if (io) {
      io.to(`project_${task.projectId}`).emit('comment_added', fullComment);
    }

    // 5. Log Activity
    await ActivityLog.create({
      projectId: task.projectId,
      userId: req.user.id,
      action: 'TASK_COMMENT_ADDED',
      message: `Comment added to task "${task.title}"`
    });

    // 6. Notify Assignee (if different user)
    if (task.assigneeId && task.assigneeId !== req.user.id) {
      await sendNotification({
        userId: task.assigneeId,
        projectId: task.projectId,
        title: 'New Comment on Task',
        message: `New comment on task "${task.title}"`,
        io: req.app.get('io')
      });
    }

    // RETURN THE FULL OBJECT (Important for Frontend)
    res.status(201).json(fullComment);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * GET COMMENTS FOR TASK
 * Allowed: Any project member
 */
exports.getTaskComments = async (req, res) => {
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

    const comments = await TaskComment.findAll({
      where: { taskId },
      include: [
        {
          model: User,
          attributes: ['id', 'name', 'role']
        }
      ],
      order: [['createdAt', 'ASC']]
    });

    res.json(comments);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * DELETE COMMENT
 * Allowed: Comment owner OR PROJECT_MANAGER
 */
exports.deleteComment = async (req, res) => {
  try {
    const { commentId } = req.params;

    const comment = await TaskComment.findByPk(commentId);
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    const task = await Task.findByPk(comment.taskId);

    const member = await ProjectMember.findOne({
      where: { projectId: task.projectId, userId: req.user.id }
    });

    if (
      comment.userId !== req.user.id &&
      (!member || member.role !== 'PROJECT_MANAGER')
    ) {
      return res.status(403).json({ message: 'Not allowed to delete comment' });
    }

    await comment.destroy();

    await ActivityLog.create({
      projectId: task.projectId,
      userId: req.user.id,
      action: 'TASK_COMMENT_DELETED',
      message: `Comment deleted from task "${task.title}"`
    });

    res.json({ message: 'Comment deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};