"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class ProductCategories extends Model {

    static associate(models) {
      ProductCategories.belongsToMany(models.MainProducts, {
        through: "MainProductCategories",
        foreignKey: "categoryId",
        otherKey: "mainProductId",
        as: "mainProducts",  // Use the same alias here as in MainProducts.belongsToMany
      });
    }
  }
  ProductCategories.init(
    {
      name: {
        type: DataTypes.STRING(500),
        unique: true, // Add this line to make the 'name' attribute unique
      },
    },
    {
      sequelize,
      modelName: "ProductCategories",
    }
  );
  return ProductCategories;
};
