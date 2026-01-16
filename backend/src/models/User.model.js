module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define('User', {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    email: {
      type: DataTypes.STRING,
      unique: true,
      allowNull: false
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false
    },
    role: {
      type: DataTypes.ENUM('ADMIN', 'PM', 'DEV', 'QA', 'VIEWER'),
      defaultValue: 'DEV'
    }
  });

  User.associate = models => {
    User.belongsToMany(models.Project, {
      through: models.ProjectMember,
      foreignKey: 'userId'
    });
  };

  return User;
};
