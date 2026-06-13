"use strict";
const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Lifestyle extends Model {
    static associate(models) {
      Lifestyle.belongsTo(models.Customer, {
        foreignKey: "customerId",
        as: "customer",
      });
    }
  }

  Lifestyle.init(
    {
      smoke: DataTypes.STRING,
      diet: DataTypes.STRING,
      alcohol: DataTypes.STRING,
      unitOfAlcohol: DataTypes.STRING,
      exercise: DataTypes.STRING,
      hoursOfSleep: DataTypes.STRING,
      underStress: DataTypes.STRING,
      standPerDay: DataTypes.STRING,
      stepsPerDay: DataTypes.STRING,
      lastBPcheck: DataTypes.STRING,
      BDM: DataTypes.STRING,
      BodyFat: DataTypes.STRING,
      lastBP: DataTypes.STRING,
      restingHeartRate: DataTypes.STRING,
      completedPercentage: DataTypes.FLOAT,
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
      modelName: "Lifestyle",
    }
  );

  return Lifestyle;
};
