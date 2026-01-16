module.exports = (sequelize, DataTypes) => {
  const Task = sequelize.define('Task', {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false
    },
    description: {
      type: DataTypes.TEXT
    },
    status: {
      type: DataTypes.ENUM('TODO', 'IN_PROGRESS', 'DONE'),
      defaultValue: 'TODO'
    },
    priority: {
      type: DataTypes.ENUM('LOW', 'MEDIUM', 'HIGH'),
      defaultValue: 'MEDIUM'
    },
    createdBy: {
      type: DataTypes.INTEGER,
      allowNull: false
    }
  });

  Task.associate = models => {
    Task.belongsTo(models.Project, { foreignKey: 'projectId' });
    Task.belongsTo(models.User, { as: 'assignee', foreignKey: 'assigneeId' });
  };

  return Task;
};
