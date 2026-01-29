const { Task, Sprint, ProjectMember } = require('../models');

/**
 * Resolve projectId from taskId
 */
exports.resolveProjectFromTask = async (req, res, next) => {
  const task = await Task.findByPk(req.params.taskId);
  if (!task) return res.status(404).json({ message: 'Task not found' });

  req.projectId = task.projectId;
  next();
};

/**
 * Resolve projectId from sprintId
 */
exports.resolveProjectFromSprint = async (req, res, next) => {
  const sprint = await Sprint.findByPk(req.params.sprintId);
  if (!sprint) return res.status(404).json({ message: 'Sprint not found' });

  req.projectId = sprint.projectId;
  next();
};

/**
 * Resolve projectId directly from params
 */
exports.resolveProjectFromParam = (req, res, next) => {
  req.projectId = req.params.projectId;
  next();
};