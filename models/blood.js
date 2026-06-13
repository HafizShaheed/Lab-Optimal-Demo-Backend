"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class Blood extends Model {
    static associate(models) {
      Blood.belongsTo(models.Customer, {
        foreignKey: "customerId",
        as: "customer",
      });
    }
  }
  Blood.init(
    {
      Symptoms: DataTypes.STRING,
      Enlarged: DataTypes.STRING,
      Medications: DataTypes.STRING,
      SkinColor: DataTypes.STRING,
      Nails: DataTypes.STRING,
      StoolColor: DataTypes.STRING,
      BloodDisorder: DataTypes.STRING,
      BloodTransfusion: DataTypes.STRING,
      Pain: DataTypes.STRING,
      ExoticDisease: DataTypes.STRING,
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
      modelName: "Blood",
    }
  );
  return Blood;
};
