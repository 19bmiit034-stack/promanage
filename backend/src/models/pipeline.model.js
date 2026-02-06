const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Pipeline = sequelize.define('Pipeline', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  projectId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'Default Pipeline'
  },
  type: {
    type: DataTypes.ENUM('CI', 'CD'),
    defaultValue: 'CI'
  }
}, {
  tableName: 'Pipelines'
});

module.exports = Pipeline;