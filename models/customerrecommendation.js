// models/CustomerRecommendation.js
'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class CustomerRecommendation extends Model {
    static associate(models) {
      // Define associations here
      CustomerRecommendation.belongsTo(models.Customer, {
        foreignKey: 'customerId',
        as: 'customer'
      });
      CustomerRecommendation.belongsTo(models.Recommendations, {
        foreignKey: 'recommendationId',
        as: 'recommendations'
      });
      CustomerRecommendation.belongsTo(models.MainProductTest, {
        foreignKey: 'mainProductTestId',
        as: 'mainProductTest'
      });
      CustomerRecommendation.belongsTo(models.BuildProductTest, {
        foreignKey: 'buildProductTestId',
        as: 'buildProductTest'
      });

      // Define association with RecommendationBiomarker
      CustomerRecommendation.hasMany(models.RecommendationBiomarker, {
        foreignKey: 'recommendationId',
        as: 'recommendationBiomarkers'
      });
    }
  }
  CustomerRecommendation.init({
    customerId: DataTypes.INTEGER,
    recommendationId: DataTypes.INTEGER,
    mainProductTestId: DataTypes.INTEGER,
    buildProductTestId: DataTypes.INTEGER,
    isDeleted: DataTypes.BOOLEAN,
    schedularTime: DataTypes.DATE,
    monday: DataTypes.BOOLEAN,
    tuesday: DataTypes.BOOLEAN,
    wednesday: DataTypes.BOOLEAN,
    thursday: DataTypes.BOOLEAN,
    friday: DataTypes.BOOLEAN,
    saturday: DataTypes.BOOLEAN,
    sunday: DataTypes.BOOLEAN,
  }, {
    sequelize,
    modelName: 'CustomerRecommendation',
  });
  return CustomerRecommendation;
};
