const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const PipelineRun = sequelize.define('PipelineRun', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  pipelineId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  commitHash: {
    type: DataTypes.STRING,
    allowNull: false
  },
  branch: {
    type: DataTypes.STRING,
    allowNull: false
  },
  message: {
    type: DataTypes.STRING
  },
  status: {
    type: DataTypes.ENUM('PENDING', 'IN_PROGRESS', 'SUCCESS', 'FAILED'),
    defaultValue: 'PENDING'
  },
  // 🟢 NEW: Deployment Status
  deploymentStatus: {
    type: DataTypes.ENUM('NONE', 'DEPLOYING', 'DEPLOYED', 'FAILED'),
    defaultValue: 'NONE'
  },
  logs: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  startTime: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  endTime: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  tableName: 'PipelineRuns'
});

module.exports = PipelineRun;