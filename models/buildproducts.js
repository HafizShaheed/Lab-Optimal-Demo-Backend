"use strict";
const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class BuildProducts extends Model {
    static associate(models) {
      BuildProducts.belongsToMany(models.Biomarkers, {
        through: "BiomarkerBuildProduct", // Name of the intermediary table
        foreignKey: "buildProductId",
        otherKey: "biomarkerId",
        as: "biomarkers",
      });

      BuildProducts.hasMany(models.SuggestedTest, {
        foreignKey: 'customerId',
        as: 'suggestedTests'
      });

      BuildProducts.belongsToMany(models.Order, {
        through: "BuildProductOrders",
        foreignKey: "buildProductId",
        otherKey: "orderId",
        as: "orders",
      });
    }
  }
  BuildProducts.init(
    {
      name: DataTypes.STRING,
      regularPrice: DataTypes.FLOAT,
      salePrice: DataTypes.FLOAT,
      sku: DataTypes.STRING,
      testKit: DataTypes.BOOLEAN,
      isDeleted: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
    },
    {
      sequelize,
      modelName: "BuildProducts",
    }
  );
  return BuildProducts;
};
