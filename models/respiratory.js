"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class Respiratory extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      Respiratory.belongsTo(models.Customer, {
        foreignKey: "customerId",
        as: "customer",
      });
    }
  }
  Respiratory.init(
    {
      BreathingProblems: DataTypes.STRING,
      Symptoms: DataTypes.STRING,
      Working: DataTypes.STRING,
      SeasonalAllergies: DataTypes.STRING,
      CompletedPercentage: DataTypes.FLOAT,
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
      modelName: "Respiratory",
    }
  );
  return Respiratory;
};
