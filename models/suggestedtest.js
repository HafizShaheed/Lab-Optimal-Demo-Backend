'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class SuggestedTest extends Model {
    static associate(models) {
      // define association here
      SuggestedTest.belongsTo(models.Practitioner, {
        foreignKey: 'practitionerId',
        as: 'Practitioner'
      });

      SuggestedTest.belongsTo(models.Customer, {
        foreignKey: 'customerId',
        as: 'customer'
      });

      SuggestedTest.belongsTo(models.MainProducts, {
        foreignKey: 'mainProductId',
        as: 'mainProduct'
      });

      SuggestedTest.belongsTo(models.BuildProducts, {
        foreignKey: 'buildProductId',
        as: 'buildProduct'
      });

    }
  }

  SuggestedTest.init(
    {
      customerId: DataTypes.INTEGER,
      mainProductId: DataTypes.INTEGER,
      buildProductId: DataTypes.INTEGER,
      practitionerId: DataTypes.INTEGER,
      isRead: DataTypes.BOOLEAN,
      status: {
        type: DataTypes.STRING,
        defaultValue: 'PENDING'
      }
    },
    {
      sequelize,
      modelName: 'SuggestedTest',
    }
  );

  return SuggestedTest;
};
