"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      User.belongsTo(models.Roles, {
        foreignKey: "roleId",
        as: "role",
      });
    }
  }
  User.init(
    {
      firstName: DataTypes.STRING(250),
      lastName: DataTypes.STRING(250),
      email: DataTypes.STRING(250),
      password: DataTypes.STRING(250),
      username: DataTypes.STRING(100),
      lastLogin: {
        type: DataTypes.DATE,
      },
      roleId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      }
    },
    {
      sequelize,
      modelName: "User",
      tableName: "Users",
    }
  );
  return User;
};
