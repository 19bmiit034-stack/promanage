const sendEmail = require('../utils/emailService');
const { taskAssignedEmail, taskStatusEmail } = require('../utils/emailTemplates');
const { Task, ProjectMember, ActivityLog, User, Project } = require('../models');
const sendNotification = require('../utils/notificationService');

/**
 * CREATE TASK
 * Allowed: PROJECT_MANAGER, DEVELOPER
 */
exports.createTask = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { title, description, priority, assigneeId } = req.body;

    // Check creator is project member
    const member = await ProjectMember.findOne({
      where: { projectId, userId: req.user.id }
    });

    if (!member) {
      return res.status(403).json({ message: 'Not a project member' });
    }

    if (!['PROJECT_MANAGER', 'DEVELOPER'].includes(member.role)) {
      return res.status(403).json({ message: 'Not allowed to create task' });
    }

    // Validate assignee belongs to project
    if (assigneeId) {
      const assignee = await ProjectMember.findOne({
        where: { projectId, userId: assigneeId }
      });

      if (!assignee) {
        return res.status(400).json({ message: 'Assignee not in project' });
      }
    }

    const task = await Task.create({
      title,
      description,
      priority,
      projectId,
      assigneeId,
      createdBy: req.user.id
    });

    // Activity log
    await ActivityLog.create({
      projectId,
      userId: req.user.id,
      action: 'TASK_CREATED',
      message: `Created task "${task.title}"`
    });

    // Notify assignee
    if (assigneeId) {
      const user = await User.findByPk(assigneeId);
      const project = await Project.findByPk(projectId);

      await sendNotification({
        userId: assigneeId,
        projectId,
        title: 'New Task Assigned',
        message: `You were assigned task "${task.title}"`
      });

      await sendEmail({
        to: user.email,
        subject: 'New Task Assigned',
        html: taskAssignedEmail({
          userName: user.name,
          taskTitle: task.title,
          projectName: project.name
        })
      });
    }

    res.status(201).json(task);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * GET PROJECT TASKS (KANBAN FORMAT)
 * Allowed: Any project member
 */
exports.getProjectTasks = async (req, res) => {
  try {
    const { projectId } = req.params;

    const member = await ProjectMember.findOne({
      where: { projectId, userId: req.user.id }
    });

    if (!member) {
      return res.status(403).json({ message: 'Not a project member' });
    }

    const tasks = await Task.findAll({
      where: { projectId },
      order: [['createdAt', 'DESC']]
    });

    const grouped = {
      BACKLOG: [],
      TODO: [],
      IN_PROGRESS: [],
      CODE_REVIEW: [],
      QA: [],
      DONE: []
    };

    tasks.forEach(task => {
      grouped[task.status]?.push(task);
    });

    res.json(grouped);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * UPDATE TASK STATUS
 * Jira-style transition rules enforced
 */
exports.updateTaskStatus = async (req, res) => {
  try {
    const { taskId } = req.params;
    const { status } = req.body;

    const task = await Task.findByPk(taskId);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const member = await ProjectMember.findOne({
      where: {
        projectId: task.projectId,
        userId: req.user.id
      }
    });

    if (!member) {
      return res.status(403).json({ message: 'Not a project member' });
    }

    // Jira-like role-based transitions
    const allowedTransitions = {
      PROJECT_MANAGER: ['BACKLOG', 'TODO', 'IN_PROGRESS', 'DONE'],
      DEVELOPER: ['IN_PROGRESS', 'CODE_REVIEW', 'QA'],
      QA: ['DONE']
    };

    if (!allowedTransitions[member.role]?.includes(status)) {
      return res.status(403).json({ message: 'Invalid status transition' });
    }

    task.status = status;
    await task.save();

    // Activity log
    await ActivityLog.create({
      projectId: task.projectId,
      userId: req.user.id,
      action: 'TASK_STATUS_CHANGED',
      message: `Moved task "${task.title}" to ${status}`
    });

    // Notify assignee
    if (task.assigneeId) {
      const user = await User.findByPk(task.assigneeId);

      await sendNotification({
        userId: task.assigneeId,
        projectId: task.projectId,
        title: 'Task Status Updated',
        message: `Task "${task.title}" moved to ${status}`
      });

      await sendEmail({
        to: user.email,
        subject: 'Task Status Updated',
        html: taskStatusEmail({
          userName: user.name,
          taskTitle: task.title,
          status
        })
      });
    }

    res.json(task);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};