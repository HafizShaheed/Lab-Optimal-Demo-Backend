"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class Immunity extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      Immunity.belongsTo(models.Customer, {
        foreignKey: "customerId",
        as: "customer",
      });
    }
  }
  Immunity.init(
    {
      DescribesYouBest: DataTypes.STRING,
      LifeStyle: DataTypes.STRING,
      ChronicDiseases: DataTypes.STRING,
      Microbiome: DataTypes.STRING,
      Urine: DataTypes.STRING,
      ImmuneBoostingMedication: DataTypes.STRING,
      InfectiousDiseases: DataTypes.STRING,
      Vaccinations: DataTypes.STRING,
      AutimmuneDiseases: DataTypes.STRING,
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
      modelName: "Immunity",
    }
  );
  return Immunity;
};
