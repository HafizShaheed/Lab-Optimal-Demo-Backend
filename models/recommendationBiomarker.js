// models/RecommendationBiomarker.js
'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class RecommendationBiomarker extends Model {
    static associate(models) {
      RecommendationBiomarker.belongsTo(models.Recommendations, {
        foreignKey: 'recommendationId',
        as: 'recommendation' // Alias for the association
      });
      RecommendationBiomarker.belongsTo(models.Biomarkers, {
        foreignKey: 'biomarkerId',
        as: 'biomarker' // Alias for the association
      });
    }
  }
  RecommendationBiomarker.init({
    recommendationId: DataTypes.INTEGER,
    biomarkerId: DataTypes.INTEGER,
    status: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'RecommendationBiomarker',
    tableName: "RecommendationsBiomarkers"
  });
  return RecommendationBiomarker;
};
