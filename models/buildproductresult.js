// buildproductresult.js
'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class BuildProductResult extends Model {
    static associate(models) {
      BuildProductResult.belongsTo(models.Order, {
        foreignKey: 'OrderID',
        as: 'order'
      });

      BuildProductResult.belongsTo(models.BuildProducts, {
        foreignKey: 'ProductID',
        as: 'buildProduct'
      });

      BuildProductResult.belongsTo(models.Customer, {
        foreignKey: 'customerId',
        as: 'customer'
      });


      BuildProductResult.belongsTo(models.Biomarkers, {
        foreignKey: 'BiomarkerID',
        as: 'biomarker'
      });

      BuildProductResult.belongsTo(models.BuildProductTest, {
        foreignKey: 'BuildProductTestID', // Replace with your actual foreign key
        as: 'buildProductTest',
      });
      // In BuildProductResult model definition
      BuildProductResult.belongsTo(models.BuildProductTest, { foreignKey: 'BuildProductTestID', as: 'BuildProductTest' });

    }
  }

  BuildProductResult.init({
    BuildProductResultID: {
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
        model: 'BuildProducts',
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
    BuildProductTestID: { // Correct the foreign key name
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'BuildProductTests', // Adjust if the actual table name is different
        key: 'id'
      }
    },
    Result: DataTypes.FLOAT,
    optimalMinPerc: DataTypes.FLOAT, // New field
    optimalMaxPerc: DataTypes.FLOAT, // New field
    resultPerc: DataTypes.FLOAT, // New field
    customerId: DataTypes.INTEGER,
    biomarkerName: DataTypes.STRING(500),
    status: DataTypes.STRING,
    createdAt: DataTypes.DATE

  }, {
    sequelize,
    modelName: 'BuildProductResult',
  });

  return BuildProductResult;
};
