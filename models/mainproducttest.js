'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class MainProductTest extends Model {
    static associate(models) {
      MainProductTest.belongsTo(models.Order, {
        foreignKey: 'orderId',
        as: 'order'
      });

      MainProductTest.belongsTo(models.Customer, {
        foreignKey: 'customerId',
        as: 'customer'
      });

      MainProductTest.belongsTo(models.User, {
        foreignKey: 'practitionerId',
        as: 'practitioner'
      });

      MainProductTest.belongsTo(models.MainProducts, {
        foreignKey: 'mainProductId',
        as: 'mainProduct'
      });

      MainProductTest.hasMany(models.MainProductResult, {
        foreignKey: 'MainProductTestID',
        as: 'mainProductResults', // Use the correct alias here
      });
    }
  }

  MainProductTest.init({
    Summary: DataTypes.STRING(1000),
    CollectionDate: DataTypes.DATE,
    Desirable: DataTypes.INTEGER, // New field
    Abnormal: DataTypes.INTEGER, // New field
    AtRisk: DataTypes.INTEGER, // New field
    Instructions: DataTypes.TEXT,
    TestRecommendation: DataTypes.TEXT
  }, {
    sequelize,
    modelName: 'MainProductTest',
    tableName: 'MainProductTest',
  });

  return MainProductTest;
};
