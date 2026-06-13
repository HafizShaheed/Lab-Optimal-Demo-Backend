// In models/category.js
"use strict";
const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Category extends Model {
    static associate(models) {
      Category.belongsToMany(models.BlogPost, {
        through: "BlogPostCategories",
        foreignKey: "CategoryId",
        otherKey: "BlogPostId",
        as: "blogPosts",
      });
    }
  }

  Category.init(
    {
      name: DataTypes.STRING(100),
    },
    {
      sequelize,
      modelName: "Category",
    }
  );

  return Category;
};
