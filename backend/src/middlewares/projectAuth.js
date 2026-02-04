const { ProjectMember } = require('../models');

exports.isProjectMember = async (req, res, next) => {
  const member = await ProjectMember.findOne({
    where: {
      projectId: req.projectId,
      userId: req.user.id
    }
  });

  if (!member) {
    return res.status(403).json({ message: 'Not a project member' });
  }

  req.projectRole = member.role;
  next();
};

exports.isProjectManagerOrAdmin = async (req, res, next) => {
  if (req.user.role === 'ADMIN') return next();

  const member = await ProjectMember.findOne({
    where: {
      projectId: req.projectId,
      userId: req.user.id
    }
  });

  if (!member || member.role !== 'PROJECT_MANAGER') {
    return res.status(403).json({ message: 'Forbidden' });
  }

  next();
};

exports.canEditProjectContent = async (req, res, next) => {
  if (req.user.role === 'ADMIN') return next();

  // Ensure role is loaded
  if (!req.projectRole) {
    const member = await ProjectMember.findOne({
      where: { projectId: req.projectId, userId: req.user.id }
    });
    if (!member) return res.status(403).json({ message: 'Not a project member' });
    req.projectRole = member.role;
  }

  // Azure DevOps "Reader" Logic: Viewers are Read-Only
  if (req.projectRole === 'VIEWER') {
    return res.status(403).json({ 
      message: 'View Only: You do not have permission to edit content.' 
    });
  }

  next();
};