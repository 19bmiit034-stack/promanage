const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ProjectMember = sequelize.define('ProjectMember', {
  userId: {
    type: DataTypes.INTEGER,
    primaryKey: true
  },

  projectId: {
    type: DataTypes.INTEGER,
    primaryKey: true
  },
  
  role: {
    type: DataTypes.ENUM('PROJECT_MANAGER', 'DEVELOPER', 'QA', 'VIEWER'),
    allowNull: false
  }
}, {
  tableName: 'ProjectMembers',
  timestamps: true,
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
});

module.exports = ProjectMember;
