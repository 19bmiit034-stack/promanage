const { User, ProjectMember, ActivityLog } = require('../models');
const sendEmail = require('../utils/emailService');

exports.addMember = async (req, res) => {
  try {
    const { userId, role } = req.body;
    const { projectId } = req.params;

    // Check if the requester is the PM or a system ADMIN
    const manager = await ProjectMember.findOne({
      where: {
        projectId,
        userId: req.user.id,
        role: 'PROJECT_MANAGER'
      }
    });

    if (!manager && req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Only a Project Manager or Admin can manage members' });
    }

    // Industry Standard: Project-level specific roles
    const allowedRoles = ['PROJECT_MANAGER', 'DEVELOPER', 'QA', 'VIEWER'];
    if (!allowedRoles.includes(role)) {
      return res.status(400).json({ message: 'Invalid project role' });
    }

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ message: 'User does not exist in the system' });
    }

    const existing = await ProjectMember.findOne({
      where: { userId, projectId }
    });

    if (existing) {
      return res.status(400).json({ message: 'User is already a member of this project' });
    }

    await ProjectMember.create({ userId, projectId, role });

    // Log this activity for the project dashboard
    await ActivityLog.create({
      projectId,
      userId: req.user.id,
      action: 'MEMBER_ADDED',
      message: `Added ${user.name} to the project as ${role}`
    });

    await sendEmail({
      to: user.email,
      subject: 'Added to Project',
      html: `
        <h2>Hello ${user.name},</h2>
        <p>You have been added to a new project.</p>
        <p><strong>Your Project Role:</strong> ${role}</p>
        <p>Login to your dashboard to view the project boards.</p>
      `
    });

    res.status(201).json({ message: 'User added to project successfully' });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

exports.getMembers = async (req, res) => {
  try {
    const { projectId } = req.params;

    const members = await ProjectMember.findAll({
      where: { projectId },
      include: [{ 
        model: User, 
        attributes: ['id', 'name', 'email'] 
      }]
    });

    res.json(members);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.removeMember = async (req, res) => {
  try {
    const { projectId, userId } = req.params;

    const manager = await ProjectMember.findOne({
      where: {
        projectId,
        userId: req.user.id,
        role: 'PROJECT_MANAGER'
      }
    });

    if (!manager && req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Only PM or Admin can remove members' });
    }

    const deleted = await ProjectMember.destroy({
      where: { projectId, userId }
    });

    if (!deleted) {
      return res.status(404).json({ message: 'Member not found in this project' });
    }

    // Log the removal
    await ActivityLog.create({
      projectId,
      userId: req.user.id,
      action: 'MEMBER_REMOVED',
      message: `Removed user (ID: ${userId}) from the project`
    });

    res.json({ message: 'Member removed from project' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};