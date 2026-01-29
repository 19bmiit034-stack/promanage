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

// Projects & Members
User.belongsToMany(Project, { through: ProjectMember, foreignKey: 'userId' });
Project.belongsToMany(User, { through: ProjectMember, foreignKey: 'projectId' });

Project.hasMany(ProjectMember, { foreignKey: 'projectId' });
ProjectMember.belongsTo(Project, { foreignKey: 'projectId' });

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
User.hasMany(ActivityLog, { foreignKey: 'userId' });

// Project -> Repositories
Project.hasMany(Repository, { foreignKey: 'projectId' });
Repository.belongsTo(Project, { foreignKey: 'projectId' });

module.exports = {sequelize, User, Project, ProjectMember, Task, ActivityLog, Notification, Sprint, TaskAttachment, TaskComment, Repository };