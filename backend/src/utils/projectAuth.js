const { ProjectMember } = require('../models');

exports.isProjectManagerOrAdmin = async (req, res, next) => {
  try {
    if (req.user.role === 'ADMIN') {
      return next();
    }

    const member = await ProjectMember.findOne({
      where: {
        projectId: req.params.projectId,
        userId: req.user.id
      }
    });

    if (!member || member.role !== 'PROJECT_MANAGER') {
      return res.status(403).json({ message: 'Forbidden' });
    }

    next();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
