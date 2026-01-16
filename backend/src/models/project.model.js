module.exports = (sequelize, DataTypes) => {
  const Project = sequelize.define('Project', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    description: {
      type: DataTypes.TEXT
    },
    createdBy: {
      type: DataTypes.INTEGER,
      allowNull: false
    }
  });

  Project.associate = models => {
    Project.belongsToMany(models.User, {
      through: models.ProjectMember,
      foreignKey: 'projectId'
    });
  };

  return Project;
};
