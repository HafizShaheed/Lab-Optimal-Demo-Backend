"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class BlogBiomarkers extends Model {

    static associate(models) {
      BlogBiomarkers.belongsTo(models.BlogPost, {
        foreignKey: "blogId",
        otherKey: "biomarkerId",
        as: "blog",
      });
    }
  }
  BlogBiomarkers.init(
    {
        blogId: DataTypes.INTEGER,
        biomarkerId: DataTypes.INTEGER,
    },
    {
      sequelize,
      modelName: "BlogBiomarkers",
    }
  );
  return BlogBiomarkers;
};
