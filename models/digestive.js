"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class Digestive extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      Digestive.belongsTo(models.Customer, {
        foreignKey: "customerId",
        as: "customer",
      });
    }
  }
  Digestive.init(
    {
      DescribesYouBest: DataTypes.STRING,
      DigestiveDistress: DataTypes.STRING,
      BowelMovements: DataTypes.STRING,
      Chemicals: DataTypes.STRING,
      Pets: DataTypes.STRING,
      TypeOfMeat: DataTypes.STRING,
      FoodCantEat: DataTypes.STRING,
      GastrointestinalDiseases: DataTypes.STRING,
      Medications: DataTypes.STRING,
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
      modelName: "Digestive",
    }
  );
  return Digestive;
};
