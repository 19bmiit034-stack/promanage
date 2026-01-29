const { DataTypes } = require('sequelize')
const sequelize = require('../config/database')

const TaskAttachment = sequelize.define('TaskAttachment', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },

  taskId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },

  uploadedBy: {
    type: DataTypes.INTEGER,
    allowNull: false
  },

  fileUrl: {
    type: DataTypes.STRING,
    allowNull: false
  }

}, {
  tableName: 'TaskAttachments',
  timestamps: true,
  createdAt: 'createdAt',
  updatedAt: false
})

module.exports = TaskAttachment