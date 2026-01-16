const { Project,ProjectMember } = require('../models');

exports.createProject = async (req, res) => {
  try {
    const project = await Project.create({
      name: req.body.name,
      description: req.body.description,
      createdBy: req.user.id
    });

    await ProjectMember.create({
      projectId: project.id,
      userId: req.user.id,
      role: 'PROJECT_MANAGER'
    });

    res.status(201).json(project);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getMyProjects = async (req, res) => {
  try {
    const projects = await Project.findAll({
      include: {
        model: ProjectMember,
        where: { userId: req.user.id }
      }
    });

    res.json(projects);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
