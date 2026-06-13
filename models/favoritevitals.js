'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class FavoriteVitals extends Model {
    static associate(models) {
      FavoriteVitals.belongsTo(models.Customer, {
        foreignKey: 'customerId',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
      });
    }
  };
  FavoriteVitals.init({
    id: {
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
      type: DataTypes.INTEGER
    },
    vitalArray: {
      type: DataTypes.TEXT('long'),
      allowNull: false
    },
    customerId: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    createdAt: {
      allowNull: false,
      type: DataTypes.DATE
    },
    updatedAt: {
      allowNull: false,
      type: DataTypes.DATE
    }
  }, {
    sequelize,
    modelName: 'FavoriteVitals',
    tableName: 'favoritevitals',
    timestamps: true
  });
  return FavoriteVitals;
};
