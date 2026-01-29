const { Repository, ProjectMember, ActivityLog } = require('../models');

/**
 * LINK A REPOSITORY (PM ONLY)
 */
exports.addRepository = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { name, repoUrl } = req.body;

    // 1. Verify User is PM or Admin
    const member = await ProjectMember.findOne({
      where: { projectId, userId: req.user.id, role: 'PROJECT_MANAGER' }
    });

    if (!member && req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Only Project Managers can link repositories' });
    }

    // 2. Create the Link
    const repo = await Repository.create({
      projectId,
      name,
      repoUrl
    });

    // 3. Log Activity
    await ActivityLog.create({
      projectId,
      userId: req.user.id,
      action: 'REPO_LINKED',
      message: `Linked code repository: ${name}`
    });

    res.status(201).json(repo);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * GET LINKED REPOSITORIES (ANY MEMBER)
 */
exports.getRepositories = async (req, res) => {
  try {
    const { projectId } = req.params;

    // Verify Project Membership
    const member = await ProjectMember.findOne({
      where: { projectId, userId: req.user.id }
    });

    if (!member) {
      return res.status(403).json({ message: 'You are not a member of this project' });
    }

    const repos = await Repository.findAll({
      where: { projectId },
      order: [['createdAt', 'DESC']]
    });

    res.json(repos);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * UNLINK REPOSITORY (PM ONLY)
 */
exports.removeRepository = async (req, res) => {
  try {
    const { repoId } = req.params;

    const repo = await Repository.findByPk(repoId);
    if (!repo) return res.status(404).json({ message: 'Repository not found' });

    // Verify PM Permission
    const member = await ProjectMember.findOne({
      where: { projectId: repo.projectId, userId: req.user.id, role: 'PROJECT_MANAGER' }
    });

    if (!member && req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Only PM can unlink repositories' });
    }

    await repo.destroy();

    await ActivityLog.create({
      projectId: repo.projectId,
      userId: req.user.id,
      action: 'REPO_UNLINKED',
      message: `Unlinked repository: ${repo.name}`
    });

    res.json({ message: 'Repository unlinked successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};