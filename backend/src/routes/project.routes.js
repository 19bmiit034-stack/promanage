const express = require('express');
const router = express.Router();
const upload = require('../config/multer'); // Ensure you have this configured

// Import Controllers
const projectController = require('../controllers/project.controller');
const memberController = require('../controllers/projectMember.controller');
const sprintController = require('../controllers/sprint.controller');
const taskController = require('../controllers/task.controller');
const commentController = require('../controllers/taskComment.controller');
const activityController = require('../controllers/activity.controller');
const attachmentController = require('../controllers/taskAttachment.controller'); 
const repositoryController = require('../controllers/repository.controller');
const analyticsController = require('../controllers/analytics.controller');
const pipelineController = require('../controllers/pipeline.controller');

// Import Middlewares
const { authenticate, authorize } = require('../middlewares/auth.middleware');
const { isProjectMember, isProjectManagerOrAdmin, canEditProjectContent } = require('../middlewares/projectAuth');
const { 
  resolveProjectFromParam, 
  resolveProjectFromTask, 
  resolveProjectFromSprint 
} = require('../middlewares/resolveProject.middleware');
/* ==========================================================================
   1. PROJECT ROUTES
   ========================================================================== */
router.post('/', authenticate, authorize('ADMIN', 'PM'), projectController.createProject);
router.get('/my-projects', authenticate, projectController.getMyProjects);
router.get('/:projectId/activity', authenticate, resolveProjectFromParam, isProjectMember, activityController.getProjectActivity);

/* ==========================================================================
   2. MEMBER ROUTES (PM ONLY)
   ========================================================================== */
router.post('/:projectId/members', authenticate, resolveProjectFromParam, isProjectManagerOrAdmin, memberController.addMember);
router.get('/:projectId/members', authenticate, resolveProjectFromParam, isProjectMember, memberController.getMembers);
router.delete('/:projectId/members/:userId', authenticate, resolveProjectFromParam, isProjectManagerOrAdmin, memberController.removeMember);

/* ==========================================================================
   3. SPRINT ROUTES (PM ONLY)
   ========================================================================== */
// Viewers CANNOT Create/Manage Sprints
router.post('/:projectId/sprints', authenticate, resolveProjectFromParam, isProjectManagerOrAdmin, sprintController.createSprint);
router.get('/:projectId/sprints', authenticate, resolveProjectFromParam, isProjectMember, sprintController.getProjectSprints);
router.patch('/sprints/:sprintId/start', authenticate, resolveProjectFromSprint, isProjectManagerOrAdmin, sprintController.startSprint);
router.patch('/sprints/:sprintId/complete', authenticate, resolveProjectFromSprint, isProjectManagerOrAdmin, sprintController.completeSprint);
router.get('/sprints/:sprintId/burndown', authenticate, analyticsController.getBurndownData);

/* ==========================================================================
   4. TASK ROUTES (CONTRIBUTORS)
   ========================================================================== */
router.post('/:projectId/tasks', authenticate, resolveProjectFromParam, isProjectMember, canEditProjectContent, taskController.createTask);
router.get('/:projectId/tasks', authenticate, resolveProjectFromParam, isProjectMember, taskController.getProjectTasks);
router.patch('/tasks/:taskId/status', authenticate, resolveProjectFromTask, isProjectMember, canEditProjectContent, taskController.updateTaskStatus);
router.put('/tasks/:taskId', authenticate, taskController.updateTask); // Ensure resolveProject is handled inside or via param middleware if logic changes, but typically needs auth + permission. 
router.get('/tasks/:taskId', authenticate, resolveProjectFromTask, isProjectMember, taskController.getTaskDetails);

/* ==========================================================================
   5. TASK EXTRAS (Comments & Attachments)
   ========================================================================== */
//  COMMENTS: Block Viewers (Read-Only access usually means no commenting)
router.post('/tasks/:taskId/comments', authenticate, resolveProjectFromTask, isProjectMember, canEditProjectContent, commentController.addComment);
router.get('/tasks/:taskId/comments', authenticate, resolveProjectFromTask, isProjectMember, commentController.getTaskComments);
router.delete('/comments/:commentId', authenticate, commentController.deleteComment); 

// ATTACHMENTS: Block Viewers
router.post('/tasks/:taskId/attachments', authenticate, resolveProjectFromTask, isProjectMember, canEditProjectContent, upload.single('file'), attachmentController.addAttachment);
router.get('/tasks/:taskId/attachments', authenticate, resolveProjectFromTask, isProjectMember, attachmentController.getTaskAttachments);
router.delete('/attachments/:attachmentId', authenticate, attachmentController.deleteAttachment);
router.get('/tasks/:taskId/history', authenticate, resolveProjectFromTask, isProjectMember, activityController.getTaskHistory);

/* ==========================================================================
   6. REPOSITORY ROUTES (PM/Admin Only usually, or Devs)
   ========================================================================== */
router.post(
  '/:projectId/repos', 
  authenticate, 
  resolveProjectFromParam, 
  isProjectManagerOrAdmin, // Usually only PM connects repos
  repositoryController.addRepository
);

router.get(
  '/:projectId/repos', 
  authenticate, 
  resolveProjectFromParam, 
  isProjectMember, // Viewers can see linked repos
  repositoryController.getRepositories
);

router.delete(
  '/repos/:repoId',
  authenticate,
  isProjectManagerOrAdmin, // Only PM removes repos
  repositoryController.removeRepository
);
router.get('/repos/:repoId/branches', authenticate, repositoryController.getBranches);
router.get('/repos/:repoId/contents', authenticate, repositoryController.getRepoContents);
router.get('/repos/:repoId/file', authenticate, repositoryController.getFileContent);
router.get('/repos/:repoId/commits', authenticate, repositoryController.getRepoCommits);
router.put('/repos/:repoId/file', authenticate, repositoryController.updateFileContent); 
router.post('/repos/:repoId/branches', authenticate, repositoryController.createBranch); 
router.delete('/repos/:repoId/branches/:branchName', authenticate, repositoryController.deleteBranch);
router.get('/repos/:repoId/commits/:sha', authenticate, repositoryController.getCommitDetails); 
router.get('/repos/:repoId/pulls', authenticate, repositoryController.getPullRequests);
router.post('/repos/:repoId/pulls', authenticate, repositoryController.createPullRequest);
router.get('/repos/:repoId/pulls/:number', authenticate, repositoryController.getPullRequestDetails);
router.put('/repos/:repoId/pulls/:number/merge', authenticate, repositoryController.mergePullRequest);
router.get('/:projectId/pipelines', authenticate, pipelineController.getProjectPipelines);
router.get('/pipelines/run/:runId', authenticate, pipelineController.getPipelineRun);
module.exports = router;