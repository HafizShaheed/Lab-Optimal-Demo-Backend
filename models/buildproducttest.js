// buildproducttest.js
'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class BuildProductTest extends Model {
    static associate(models) {
      BuildProductTest.belongsTo(models.Order, {
        foreignKey: 'orderId',
        as: 'order'
      });

      BuildProductTest.belongsTo(models.Customer, {
        foreignKey: 'customerId',
        as: 'customer'
      });

      BuildProductTest.belongsTo(models.User, {
        foreignKey: 'practitionerId',
        as: 'practitioner'
      });

      BuildProductTest.belongsTo(models.BuildProducts, {
        foreignKey: 'buildProductId',
        as: 'buildProduct'
      });

      // In BuildProductTest model definition
BuildProductTest.hasMany(models.BuildProductResult, { foreignKey: 'BuildProductTestID', as: 'BuildProductResults' });


    }
  }
  BuildProductTest.init({
    Summary: DataTypes.STRING,
    CollectionDate: DataTypes.DATE,
    Desirable: DataTypes.INTEGER, // New field
    Abnormal: DataTypes.INTEGER, // New field
    AtRisk: DataTypes.INTEGER, // New field
    Instructions: DataTypes.TEXT,
    TestRecommendation: DataTypes.TEXT
  }, {
    sequelize,
    modelName: 'BuildProductTest',
  });
  return BuildProductTest;
};
