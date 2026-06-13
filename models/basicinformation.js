"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class BasicInformation extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // Define association with MainGoal
      BasicInformation.belongsToMany(models.MainGoals, {
        through: "BasicInformationMainGoals",
        foreignKey: "BasicInformationId",
        otherKey: "MainGoalId",
        as: "mainGoals", // You can use any alias you prefer
      });

      BasicInformation.belongsTo(models.Customer, {
        foreignKey: "customerId",
        as: "customer",
      });
    }
  }
  BasicInformation.init(
    {
      age: DataTypes.INTEGER,
      height: DataTypes.FLOAT,
      weight: DataTypes.FLOAT,
      sex: DataTypes.STRING,
      completePercentage: DataTypes.FLOAT,
      customerId: {
        type: DataTypes.INTEGER,
        references: {
          model: "Customers",
          key: "id",
        },
      },
    },
    {
      sequelize,
      modelName: "BasicInformation",
    }
  );
  return BasicInformation;
};
