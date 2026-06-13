'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class MainProductResult extends Model {
    static associate(models) {
      MainProductResult.belongsTo(models.Order, {
        foreignKey: 'OrderID',
        as: 'order'
      });

      MainProductResult.belongsTo(models.Customer, {
        foreignKey: 'customerId',
        as: 'customer'
      });

      MainProductResult.belongsTo(models.MainProducts, {
        foreignKey: 'ProductID',
        as: 'mainProduct'
      });

      MainProductResult.belongsTo(models.TestPanel, {
        foreignKey: 'TestPanelID',
        as: 'testPanel'
      });

      MainProductResult.belongsTo(models.Biomarkers, {
        foreignKey: 'BiomarkerID',
        as: 'biomarker'
      });

      MainProductResult.belongsTo(models.MainProductTest, {
        foreignKey: 'MainProductTestID',
        as: 'mainProductTest', // Use the correct alias here
      });

    }
  }

  MainProductResult.init({
    MainProductResultID: {
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true,
      autoIncrement: true
    },
    OrderID: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Orders',
        key: 'id'
      }
    },
    ProductID: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'MainProducts',
        key: 'id'
      }
    },
    TestPanelID: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'TestPanels',
        key: 'id'
      }
    },
    BiomarkerID: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Biomarkers',
        key: 'id'
      }
    },
    optimalMinPerc: DataTypes.FLOAT, // New field
    optimalMaxPerc: DataTypes.FLOAT, // New field
    resultPerc: DataTypes.FLOAT, // New field
    Result: DataTypes.FLOAT,
    customerId: DataTypes.INTEGER,
    biomarkerName: DataTypes.STRING(500),
    status: DataTypes.STRING(500),
    createdAt: DataTypes.DATE
  }, {
    sequelize,
    modelName: 'MainProductResult',
  });

  return MainProductResult;
};
