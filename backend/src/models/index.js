const sequelize = require('../config/database');

const User = require('./user.model');
const Project = require('./project.model');
const ProjectMember = require('./projectMember.model');
const Task = require('./task.model');
const ActivityLog = require('./activityLog.model');
const Notification = require('./notification.model');
const Sprint = require('./sprint.model');
const TaskComment = require('./taskComment.model');
const TaskAttachment = require('./taskAttachment.model');
const Repository = require('./repository.model');
const Pipeline = require('./pipeline.model');
const PipelineRun = require('./pipelineRun.model');

// Projects & Members
User.belongsToMany(Project, { through: ProjectMember, foreignKey: 'userId' });
Project.belongsToMany(User, { through: ProjectMember, foreignKey: 'projectId' });

Project.hasMany(ProjectMember, { foreignKey: 'projectId' });
ProjectMember.belongsTo(Project, { foreignKey: 'projectId' });

User.hasMany(ProjectMember, { foreignKey: 'userId' });
ProjectMember.belongsTo(User, { foreignKey: 'userId' });

// Project -> Sprints -> Tasks
Project.hasMany(Sprint, { foreignKey: 'projectId' });
Sprint.belongsTo(Project, { foreignKey: 'projectId' });

Sprint.hasMany(Task, { foreignKey: 'sprintId' });
Task.belongsTo(Sprint, { foreignKey: 'sprintId' });

Project.hasMany(Task, { foreignKey: 'projectId' });
Task.belongsTo(Project, { foreignKey: 'projectId' });

// Task Details
Task.hasMany(TaskComment, { foreignKey: 'taskId' });
TaskComment.belongsTo(Task, { foreignKey: 'taskId' });

Task.hasMany(TaskAttachment, { foreignKey: 'taskId' });
TaskAttachment.belongsTo(Task, { foreignKey: 'taskId' });

// Logs & Notifications
User.hasMany(Notification, { foreignKey: 'userId' });
Project.hasMany(Notification, { foreignKey: 'projectId' });

Project.hasMany(ActivityLog, { foreignKey: 'projectId' });
ActivityLog.belongsTo(Project, { foreignKey: 'projectId' });

User.hasMany(ActivityLog, { foreignKey: 'userId' });
ActivityLog.belongsTo(User, { foreignKey: 'userId' }); 

Task.hasMany(ActivityLog, { foreignKey: 'taskId' });
ActivityLog.belongsTo(Task, { foreignKey: 'taskId' });

// Project -> Repositories
Project.hasMany(Repository, { foreignKey: 'projectId' });
Repository.belongsTo(Project, { foreignKey: 'projectId' });

// User can be the 'Reporter' (createdBy) or 'Assignee' (assigneeId)
User.hasMany(Task, { foreignKey: 'assigneeId', as: 'assignedTasks' });
Task.belongsTo(User, { foreignKey: 'assigneeId', as: 'assignee' }); 

User.hasMany(Task, { foreignKey: 'createdBy', as: 'reportedTasks' });
Task.belongsTo(User, { foreignKey: 'createdBy', as: 'reporter' });

User.hasMany(TaskComment, { foreignKey: 'userId' });
TaskComment.belongsTo(User, { foreignKey: 'userId' });

User.hasMany(TaskAttachment, { foreignKey: 'uploadedBy' });
TaskAttachment.belongsTo(User, { foreignKey: 'uploadedBy', as: 'uploader' });

// Pipeline Relationships
Project.hasMany(Pipeline, { foreignKey: 'projectId', onDelete: 'CASCADE' });
Pipeline.belongsTo(Project, { foreignKey: 'projectId' });

Pipeline.hasMany(PipelineRun, { foreignKey: 'pipelineId', onDelete: 'CASCADE' });
PipelineRun.belongsTo(Pipeline, { foreignKey: 'pipelineId' });

module.exports = {sequelize, User, Project, ProjectMember, Task, ActivityLog, Notification, Sprint, TaskAttachment, TaskComment, Repository, Pipeline,PipelineRun };