const { Project, ProjectMember } = require('../models');

exports.createProject = async (req, res) => {
  try {
    // Only ADMINs and PMs can create projects
    if (!['ADMIN', 'PM'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Not allowed to create project' });
    }

    const project = await Project.create({
      name: req.body.name,
      description: req.body.description,
      createdBy: req.user.id
    });

    // Auto-assign the creator as the PROJECT_MANAGER
    await ProjectMember.create({
      projectId: project.id,
      userId: req.user.id,
      role: 'PROJECT_MANAGER'
    });

    res.status(201).json(project);
  } catch (err) {
    console.error(err); // Good for debugging
    res.status(500).json({ error: err.message });
  }
};

exports.getMyProjects = async (req, res) => {
  try {
    const userId = req.user.id;

    // Fetch projects where the user is a member
    const members = await ProjectMember.findAll({
      where: { userId },
      include: [{
        model: Project,
        attributes: ['id', 'name', 'description', 'createdAt']
      }]
    });

    // Extract just the project data
    const projects = members.map(m => m.Project);

    res.status(200).json(projects);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};