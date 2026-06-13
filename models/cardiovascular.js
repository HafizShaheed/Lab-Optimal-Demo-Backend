"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class Cardiovascular extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      Cardiovascular.belongsTo(models.Customer, {
        foreignKey: "customerId",
        as: "customer",
      });
    }
  }
  Cardiovascular.init(
    {
      RelativesWithDisease: DataTypes.STRING,
      RelativesMeasurment: DataTypes.STRING,
      Symptoms: DataTypes.STRING,
      AverageBP: DataTypes.STRING,
      Medications: DataTypes.STRING,
      Cholestrol: DataTypes.STRING,
      HeartSurgeries: DataTypes.STRING,
      ChronicDisease: DataTypes.STRING,
      Diet: DataTypes.STRING,
      customerId: {
        type: DataTypes.INTEGER,
        references: {
          model: "Customers",
          key: "id",
        },
      },
      Fasting: DataTypes.STRING,
      Workout: DataTypes.STRING,
      CompletedPercentage: DataTypes.FLOAT,
    },
    {
      sequelize,
      modelName: "Cardiovascular",
    }
  );
  return Cardiovascular;
};
