const { Sprint, ProjectMember, Task, ActivityLog } = require('../models');

/**
 * CREATE SPRINT
 * Allowed: PROJECT_MANAGER only
 */
exports.createSprint = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { name, startDate, endDate } = req.body;

    const member = await ProjectMember.findOne({
      where: { projectId, userId: req.user.id }
    });

    if (!member || member.role !== 'PROJECT_MANAGER') {
      return res.status(403).json({ message: 'Only Project Manager can create sprint' });
    }

    const sprint = await Sprint.create({
      projectId,
      name,
      startDate,
      endDate,
      status: 'PLANNED'
    });

    await ActivityLog.create({
      projectId,
      userId: req.user.id,
      action: 'SPRINT_CREATED',
      message: `Sprint "${name}" created`
    });

    res.status(201).json(sprint);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * GET ALL SPRINTS OF PROJECT
 * Allowed: Any project member
 */
exports.getProjectSprints = async (req, res) => {
  try {
    const { projectId } = req.params;

    const member = await ProjectMember.findOne({
      where: { projectId, userId: req.user.id }
    });

    if (!member) {
      return res.status(403).json({ message: 'Not a project member' });
    }

    const sprints = await Sprint.findAll({
      where: { projectId },
      order: [['createdAt', 'DESC']]
    });

    res.json(sprints);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * START SPRINT
 * Only one ACTIVE sprint per project
 * Allowed: PROJECT_MANAGER
 */
exports.startSprint = async (req, res) => {
  try {
    const { sprintId } = req.params;

    const sprint = await Sprint.findByPk(sprintId);
    if (!sprint) {
      return res.status(404).json({ message: 'Sprint not found' });
    }

    const member = await ProjectMember.findOne({
      where: { projectId: sprint.projectId, userId: req.user.id }
    });

    if (!member || member.role !== 'PROJECT_MANAGER') {
      return res.status(403).json({ message: 'Only Project Manager can start sprint' });
    }

    // Ensure only one active sprint
    await Sprint.update(
      { status: 'COMPLETED' },
      {
        where: {
          projectId: sprint.projectId,
          status: 'ACTIVE'
        }
      }
    );

    sprint.status = 'ACTIVE';
    await sprint.save();

    await ActivityLog.create({
      projectId: sprint.projectId,
      userId: req.user.id,
      action: 'SPRINT_STARTED',
      message: `Sprint "${sprint.name}" started`
    });

    res.json(sprint);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * COMPLETE SPRINT
 * Moves all IN_PROGRESS tasks to DONE
 * Allowed: PROJECT_MANAGER
 */
exports.completeSprint = async (req, res) => {
  try {
    const { sprintId } = req.params;

    const sprint = await Sprint.findByPk(sprintId);
    if (!sprint) {
      return res.status(404).json({ message: 'Sprint not found' });
    }

    const member = await ProjectMember.findOne({
      where: { projectId: sprint.projectId, userId: req.user.id }
    });

    if (!member || member.role !== 'PROJECT_MANAGER') {
      return res.status(403).json({ message: 'Only Project Manager can complete sprint' });
    }

    sprint.status = 'COMPLETED';
    await sprint.save();

    // Optional: auto-complete tasks
    await Task.update(
      { status: 'DONE' },
      {
        where: {
          sprintId,
          status: ['TODO', 'IN_PROGRESS']
        }
      }
    );

    await ActivityLog.create({
      projectId: sprint.projectId,
      userId: req.user.id,
      action: 'SPRINT_COMPLETED',
      message: `Sprint "${sprint.name}" completed`
    });

    res.json({ message: 'Sprint completed successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};