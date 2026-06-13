'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Recommendations extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      Recommendations.hasMany(models.RecommendationBiomarker, {
        foreignKey: 'recommendationId',
        as: 'recommendationBiomarkers' // Alias for the association
      });
    }
  }
  Recommendations.init({
    title: DataTypes.STRING(500),
    description: DataTypes.TEXT,
    implementation: DataTypes.TEXT,
    title1: DataTypes.TEXT,
    link1: DataTypes.TEXT,
    title2: DataTypes.TEXT,
    link2: DataTypes.TEXT,
    title3: DataTypes.TEXT,
    link3: DataTypes.TEXT,
    title4: DataTypes.TEXT,
    link4: DataTypes.TEXT,
    title5: DataTypes.TEXT,
    link5: DataTypes.TEXT,
    imgPath: DataTypes.STRING,
    isDelete: DataTypes.BOOLEAN
  }, {
    sequelize,
    modelName: 'Recommendations',
  });
  return Recommendations;
};