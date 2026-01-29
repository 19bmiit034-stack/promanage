const { DataTypes } = require('sequelize')
const sequelize = require('../config/database')

const TaskComment = sequelize.define('TaskComment', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },

  taskId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },

  userId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },

  comment: {
    type: DataTypes.TEXT,
    allowNull: false
  }

}, {
  tableName: 'TaskComments',
  timestamps: true,
  createdAt: 'createdAt',
  updatedAt: false
})

module.exports = TaskComment