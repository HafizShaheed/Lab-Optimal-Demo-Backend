// In models/blogpost.js
"use strict";
const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class BlogPost extends Model {
    static associate(models) {
      BlogPost.belongsToMany(models.Category, {
        through: "BlogPostCategories",
        foreignKey: "BlogPostId",
        otherKey: "CategoryId",
        as: "categories",
      });

      BlogPost.belongsToMany(models.Biomarkers, {
        through: "BlogBiomarkers",
        foreignKey: "blogId",
        otherKey: "biomarkerId",
        as: "biomarkers",
      });
      BlogPost.belongsToMany(models.Biomarkers, {
        through: "BlogBiomarkers",
        foreignKey: "blogId",
        otherKey: "biomarkerId",
      });
    }
  }

  BlogPost.init(
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      title: DataTypes.STRING(100),
      content: DataTypes.TEXT,
      featuredImagePath: DataTypes.STRING(500),
      authorImagePath: DataTypes.STRING(500),
      authorName: DataTypes.STRING(100),
      description: DataTypes.TEXT,
      isDeleted: DataTypes.BOOLEAN,
      authorDescription: DataTypes.TEXT,
      count: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      status: {
        type: DataTypes.ENUM("PUBLISH", "DRAFT"),
        allowNull: false,
      },
    },
    {
      sequelize,
      modelName: "BlogPost",
    }
  );

  return BlogPost;
};
