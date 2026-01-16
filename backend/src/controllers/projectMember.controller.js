const { User, ProjectMember } = require('../models');

exports.addMember = async (req, res) => {
  try {
    const { userId, role } = req.body;
    const { projectId } = req.params;

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const existing = await ProjectMember.findOne({
      where: { userId, projectId }
    });

    if (existing) {
      return res.status(400).json({ message: 'User already in project' });
    }

    await ProjectMember.create({ userId, projectId, role });

    res.status(201).json({ message: 'User added to project' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
