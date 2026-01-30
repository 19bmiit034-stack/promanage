const { DataTypes } = require('sequelize')
const sequelize = require('../config/database')

const Task = sequelize.define('Task', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },

  title: {
    type: DataTypes.STRING,
    allowNull: false
  },

  description: {
    type: DataTypes.TEXT
  },

  status: {
    type: DataTypes.ENUM(
      'BACKLOG',
      'TODO',
      'IN_PROGRESS',
      'CODE_REVIEW',
      'QA',
      'DONE'
    ),
    defaultValue: 'BACKLOG'
  },

  priority: {
    type: DataTypes.ENUM('LOW', 'MEDIUM', 'HIGH'),
    defaultValue: 'MEDIUM'
  },

  createdBy: {
    type: DataTypes.INTEGER,
    allowNull: false
  },

  projectId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },

  sprintId: {
    type: DataTypes.INTEGER,
    allowNull: true, 
    references: {
      model: 'Sprints',
      key: 'id'
    }
  },

  assigneeId: {
    type: DataTypes.INTEGER,
    allowNull: true
  }

}, {
  tableName: 'Tasks',
  timestamps: true,
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
})

module.exports = Task