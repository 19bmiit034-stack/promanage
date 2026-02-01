const { ActivityLog, User, ProjectMember } = require('../models');

exports.getProjectActivity = async (req, res) => {
  try {
    const { projectId } = req.params;

    // Security Check: User must be a member
    const member = await ProjectMember.findOne({
      where: { projectId, userId: req.user.id }
    });

    if (!member) {
      return res.status(403).json({ message: 'Not a project member' });
    }

    const logs = await ActivityLog.findAll({
      where: { projectId },
      include: [{
        model: User,
        attributes: ['id', 'name', 'role']
      }],
      order: [['createdAt', 'DESC']]
    });

    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getTaskHistory = async (req, res) => {
  try {
    const { taskId } = req.params;

    // Fetch logs specific to this task
    const logs = await ActivityLog.findAll({
      where: { taskId },
      include: [{
        model: User,
        attributes: ['id', 'name']
      }],
      order: [['createdAt', 'DESC']]
    });

    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};