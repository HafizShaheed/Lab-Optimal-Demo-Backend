"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class Liver extends Model {
    static associate(models) {
      Liver.belongsTo(models.Customer, {
        foreignKey: "customerId",
        as: "customer",
      });
    }
  }
  Liver.init(
    {
      Hepatitis: DataTypes.STRING,
      ChangeInBodilyWaste: DataTypes.STRING,
      Medications: DataTypes.STRING,
      GeneticConditions: DataTypes.STRING,
      FattyFoods: DataTypes.STRING,
      ToxicSubstance: DataTypes.STRING,
      Poisoning: DataTypes.STRING,
      Symptoms: DataTypes.STRING,
      AbdominalPain: DataTypes.STRING,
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
      modelName: "Liver",
    }
  );
  return Liver;
};
