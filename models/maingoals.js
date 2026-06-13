"use strict";
const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class MainGoals extends Model {
    static associate(models) {
      // Define association with BasicInformation
      MainGoals.belongsToMany(models.BasicInformation, {
        through: "BasicInformationMainGoals",
        foreignKey: "MainGoalId",
        otherKey: "BasicInformationId",
        as: "basicInformations", // You can use any alias you prefer
      });
    }
  }

  MainGoals.init(
    {
      title: DataTypes.STRING(100),
    },
    {
      sequelize,
      modelName: "MainGoals",
    }
  );

  return MainGoals;
};
