"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class Urogenital extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // Associate Urogenital with Customer
      Urogenital.belongsTo(models.Customer, {
        foreignKey: "customerId",
        onDelete: "CASCADE",
      });
    }
  }
  Urogenital.init(
    {
      Urination: DataTypes.STRING,
      Description: DataTypes.STRING,
      Symptoms: DataTypes.STRING,
      Pain: DataTypes.STRING,
      KidneyDisease: DataTypes.STRING,
      Medications: DataTypes.STRING,
      HereditaryKidneyDisease: DataTypes.STRING,
      QtyOfDrink: DataTypes.STRING,
      Injuries: DataTypes.STRING,
      STD: DataTypes.STRING,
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
      modelName: "Urogenital",
    }
  );
  return Urogenital;
};
