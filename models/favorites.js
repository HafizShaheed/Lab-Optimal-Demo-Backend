'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Favorites extends Model {
    static associate(models) {
      // Define association with Biomarkers
      Favorites.belongsTo(models.Biomarkers, {
        foreignKey: 'biomarkerId',
        as: 'biomarker', // Alias for the association
      });

      // Define association with Customer
      Favorites.belongsTo(models.Customer, {
        foreignKey: 'customerId',
        as: 'customer', // Alias for the association
      });
    }
  }

  Favorites.init(
    {
      biomarkerId: DataTypes.INTEGER,
      customerId: DataTypes.INTEGER
    },
    {
      sequelize,
      modelName: 'Favorites',
    }
  );

  return Favorites;
};
