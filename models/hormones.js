"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class Hormones extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      Hormones.belongsTo(models.Customer, {
        foreignKey: "customerId",
        as: "customer",
      });
    }
  }
  Hormones.init(
    {
      DescribeYouBest: DataTypes.STRING,
      Peculiarities: DataTypes.STRING,
      BloodPressure: DataTypes.STRING,
      HairProblems: DataTypes.STRING,
      Plaque: DataTypes.STRING,
      MetabolicMedications: DataTypes.STRING,
      TraceableRelatives: DataTypes.STRING,
      HormonalDisorders: DataTypes.STRING,
      SurgicalInterventions: DataTypes.STRING,
      Vitamins: DataTypes.STRING,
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
      modelName: "Hormones",
    }
  );
  return Hormones;
};
