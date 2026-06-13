"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class Nerves extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  Nerves.init(
    {
      trauma: DataTypes.STRING,
      Symptoms: DataTypes.STRING,
      InfectiousDisease: DataTypes.STRING,
      GeneticDiseases: DataTypes.STRING,
      NeurodegenerativeDisease: DataTypes.STRING,
      SurgicalInterventions: DataTypes.STRING,
      PeripheralDisorders: DataTypes.STRING,
      Medications: DataTypes.STRING,
      ImpairedCirculations: DataTypes.STRING,
      BiteNails: DataTypes.STRING,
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
      modelName: "Nerves",
    }
  );
  return Nerves;
};
