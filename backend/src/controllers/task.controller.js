const { Task, ProjectMember } = require('../models');

exports.createTask = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { title, description, priority, assigneeId } = req.body;

    const member = await ProjectMember.findOne({
      where: {
        projectId,
        userId: req.user.id
      }
    });

    if (!member) {
      return res.status(403).json({ message: 'Not a project member' });
    }

    const task = await Task.create({
      title,
      description,
      priority,
      projectId,
      assigneeId,
      createdBy: req.user.id
    });

    res.status(201).json(task);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
exports.getProjectTasks = async (req, res) => {
  try {
    const { projectId } = req.params;

    const member = await ProjectMember.findOne({
      where: {
        projectId,
        userId: req.user.id
      }
    });

    if (!member) {
      return res.status(403).json({ message: 'Not a project member' });
    }

    const tasks = await Task.findAll({
      where: { projectId }
    });

    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateTaskStatus = async (req, res) => {
  try {
    const { taskId } = req.params;
    const { status } = req.body;

    const task = await Task.findByPk(taskId);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    task.status = status;
    await task.save();

    res.json(task);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};