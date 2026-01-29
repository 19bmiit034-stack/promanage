const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ActivityLog = sequelize.define('ActivityLog', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },

  projectId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },

  userId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },

  action: {
    type: DataTypes.STRING, 
    allowNull: false
  },

  message: {
    type: DataTypes.STRING,
    allowNull: false
  }

}, {
  tableName: 'ActivityLogs'
});

module.exports = ActivityLog;
