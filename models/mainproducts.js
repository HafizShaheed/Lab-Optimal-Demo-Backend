"use strict";
const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class MainProducts extends Model {
    static associate(models) {
      // define association here
      MainProducts.hasMany(models.TestPanel, {
        foreignKey: "mainProductId",
        as: "testPanels",
      });

      MainProducts.hasMany(models.SuggestedTest, {
        foreignKey: 'customerId',
        as: 'suggestedTests'
      });

      MainProducts.belongsToMany(models.Links, {
        through: "MainProductLinks",
        foreignKey: "mainProductId",
        otherKey: "linksId",
        as: "links",
      });

      MainProducts.belongsToMany(models.ProductCategories, {
        through: "MainProductCategories",
        foreignKey: "mainProductId",
        otherKey: "categoryId",
        as: "productCategories",  // Use a different alias than "categoryId"
      });

      MainProducts.belongsTo(models.TestType, {
        foreignKey: "testTypeId",
        as: "testType",
      });

      MainProducts.belongsToMany(models.Order, {
        through: "MainProductOrders",
        foreignKey: "mainProductId",
        otherKey: "orderId",
        as: "orders",
      });
    }
  }
  MainProducts.init(
    {
      name: DataTypes.STRING(100),
      regularPrice: DataTypes.INTEGER,
      salePrice: DataTypes.INTEGER,
      sku: DataTypes.STRING(100),
      testKit: DataTypes.BOOLEAN,
      testTypeId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "TestTypes",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      estimatedDays: DataTypes.INTEGER,
      shortDescription: DataTypes.STRING(500),
      longDescription: DataTypes.STRING(750),
      instructions: DataTypes.STRING(400),
      primaryImagePath: DataTypes.STRING(500),
      secondaryImagePath: DataTypes.STRING(500),
      Question1: DataTypes.STRING, // Adjust the data type as needed
      Answer1: DataTypes.STRING(200),
      Question2: DataTypes.STRING(200),
      Answer2: DataTypes.STRING(200),
      Question3: DataTypes.STRING(200),
      Answer3: DataTypes.STRING(200),
      isDeleted: DataTypes.BOOLEAN,
      questions: DataTypes.STRING(800),  // Adjust the data type as needed
      answers: DataTypes.STRING(800),
    },
    {
      sequelize,
      modelName: "MainProducts",
    }
  );
  return MainProducts;
};
