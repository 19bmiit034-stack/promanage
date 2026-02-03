const sendEmail = require('../utils/emailService');
const { taskAssignedEmail, taskStatusEmail } = require('../utils/emailTemplates');
const { Task, ProjectMember, ActivityLog, User, Project, TaskComment, TaskAttachment } = require('../models');
const sendNotification = require('../utils/notificationService');

/**
 * CREATE TASK
 * Allowed: PROJECT_MANAGER, DEVELOPER
 */

exports.createTask = async (req, res) => {
  try {
    const { projectId } = req.params;

    const { title, description, priority, sprintId, assigneeId, type, storyPoints } = req.body;
    // 1. Check if user is a member
    const member = await ProjectMember.findOne({
      where: { projectId, userId: req.user.id }
    });

    if (!member) {
      return res.status(403).json({ message: 'Not a project member' });
    }

    // 2. Create the task
    const task = await Task.create({
      projectId,
      sprintId: sprintId || null,
      title,
      description,
      priority: priority || 'MEDIUM',
      type: type || 'STORY',
      storyPoints: storyPoints || 1,
      status: 'TODO',
      createdBy: req.user.id,
      assigneeId: assigneeId || null
    });

    // 3. Log Activity
    await ActivityLog.create({
      projectId,
      userId: req.user.id,
      action: 'TASK_CREATED',
      message: `Created task "${title}"`
    });

    // Notify assignee (Only if assigneeId was actually sent)
    if (assigneeId) {
      const user = await User.findByPk(assigneeId);
      const project = await Project.findByPk(projectId);

      // Check if user exists before sending email to prevent crash
      if (user) {
        await sendNotification({
          userId: assigneeId,
          projectId,
          title: 'New Task Assigned',
          message: `You were assigned task "${task.title}"`,
          io: req.app.get('io')
        });

        await sendEmail({
          to: user.email,
          subject: 'New Task Assigned',
          html: taskAssignedEmail({
            userName: user.name,
            taskTitle: task.title,
            projectName: project ? project.name : 'Project'
          })
        });
      }
    }

    res.status(201).json(task);
  } catch (err) {
    console.error(err); // Good for debugging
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
 * UPDATE TASK (General Edits)
 */
exports.updateTask = async (req, res) => {
  try {
    const { taskId } = req.params;
    const { title, description, type, storyPoints, priority, assigneeId } = req.body;

    const task = await Task.findByPk(taskId);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    // Permission Check
    const member = await ProjectMember.findOne({
      where: { projectId: task.projectId, userId: req.user.id }
    });
    if (!member || member.role === 'VIEWER') {
      return res.status(403).json({ message: 'Not authorized to edit tasks' });
    }

    // Update Fields
    if (title) task.title = title;
    if (description !== undefined) task.description = description;
    if (type) task.type = type;
    if (storyPoints) task.storyPoints = storyPoints;
    if (priority) task.priority = priority;

    // Handle Assignee Change
    let assigneeChanged = false;
    if (assigneeId !== undefined && task.assigneeId !== assigneeId) {
      task.assigneeId = assigneeId || null;
      assigneeChanged = true;
    }

    await task.save();

    // Real-Time Trigger (General Update)
    const io = req.app.get('io');
    if (io) {
      io.to(`project_${task.projectId}`).emit('task_updated', {
        taskId: task.id,
        status: task.status,
        updatedBy: req.user.id,
        message: 'Task details updated'
      });
    }

    await ActivityLog.create({
      projectId: task.projectId,
      userId: req.user.id,
      action: 'TASK_UPDATED',
      message: `Updated details for task "${task.title}"`
    });

    res.json(task);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/* update Task Status */


exports.updateTaskStatus = async (req, res) => {
  try {
    const { taskId } = req.params;
    const { status, sprintId } = req.body;

    const task = await Task.findByPk(taskId);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // 1. Check if user is a member of the project
    const member = await ProjectMember.findOne({
      where: {
        projectId: task.projectId,
        userId: req.user.id
      }
    });

    if (!member) {
      return res.status(403).json({ message: 'Not a project member' });
    }

    // 2. Permission Check: Viewers cannot update tasks
    if (member.role === 'VIEWER') {
      return res.status(403).json({ message: 'Viewers cannot update task status' });
    }

    // 3. Update Status (if provided)
    if (status) {
      task.status = status;
    }

    // We check for undefined because 'null' is a valid value (moving to Backlog)
    if (sprintId !== undefined) {
      task.sprintId = sprintId;
    }

    await task.save();

    // ---------------------------------------------------------
    //  SOCKET.IO REAL-TIME TRIGGER
    // ---------------------------------------------------------
    const io = req.app.get('io'); // Get the IO instance attached in server.js
    if (io) {
      // Emit to everyone in the project room
      io.to(`project_${task.projectId}`).emit('task_updated', {
        taskId: task.id,
        status: task.status,
        sprintId: task.sprintId,
        updatedBy: req.user.id,
        message: 'Task updated'
      });
      console.log(`Socket emitted: task_updated for Task #${task.id}`);
    }
    // ---------------------------------------------------------

    // Activity Log & Notification logic...
    let logMessage = status ? `Moved task "${task.title}" to ${status}` : `Updated sprint for task "${task.title}"`;

    await ActivityLog.create({
      projectId: task.projectId,
      userId: req.user.id,
      taskId: task.id,
      action: 'TASK_UPDATED',
      message: logMessage
    });

    // Notify Assignee
    if (task.assigneeId && task.assigneeId !== req.user.id) {
      const user = await User.findByPk(task.assigneeId);
      if (user) {
        await sendNotification({
          userId: task.assigneeId,
          projectId: task.projectId,
          title: 'Task Status Updated',
          message: `Task "${task.title}" moved to ${status}`,
          io: req.app.get('io')
        });
      }
    }

    await sendEmail({
      to: user.email,
      subject: 'Task Status Updated',
      html: taskStatusEmail({
        userName: user.name,
        taskTitle: task.title,
        status: status || 'updated'
      })
    });

    res.json(task);

  } catch (err) {
    console.error("Update Task Error:", err);
    res.status(500).json({ error: err.message });
  }
};

/**
 * GET PROJECT TASKS
 */
exports.getProjectTasks = async (req, res) => {
  try {
    const { projectId } = req.params;
    const member = await ProjectMember.findOne({ where: { projectId, userId: req.user.id } });
    if (!member) return res.status(403).json({ message: 'Not a project member' });

    const tasks = await Task.findAll({
      where: { projectId },
      order: [['createdAt', 'DESC']]
    });

    const grouped = {
      BACKLOG: [], TODO: [], IN_PROGRESS: [], CODE_REVIEW: [], QA: [], DONE: []
    };
    tasks.forEach(task => grouped[task.status]?.push(task));

    res.json(grouped);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
/**
 * GET SINGLE TASK DETAILS
 * Includes: Comments, Attachments, Assignee info
 */
exports.getTaskDetails = async (req, res) => {
  try {
    const { taskId } = req.params;

    const task = await Task.findByPk(taskId, {
      include: [
        {
          model: User,
          as: 'assignee',
          attributes: ['id', 'name', 'email']
        },
        {
          model: TaskComment,
          include: [{ model: User, attributes: ['id', 'name'] }]
        },
        {
          model: TaskAttachment,
          include: [{ model: User, as: 'uploader', attributes: ['id', 'name'] }]
        }
      ]
    });

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.json(task);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};