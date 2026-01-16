module.exports = (sequelize, DataTypes) => {
  const ProjectMember = sequelize.define('ProjectMember', {
    role: {
      type: DataTypes.ENUM('PROJECT_MANAGER', 'DEVELOPER', 'QA'),
      allowNull: false
    }
  });

  return ProjectMember;
};
