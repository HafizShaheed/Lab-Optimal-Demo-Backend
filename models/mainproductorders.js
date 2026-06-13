'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class MainProductOrders extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      MainProductOrders.belongsTo(models.MainProducts, {
        foreignKey: "mainProductId",
        as: "mainProduct",
      });
      MainProductOrders.belongsTo(models.Customer, {
        foreignKey: "customerId",
        as: "customer",
      });
    }
  }
  MainProductOrders.init({
    quantity: DataTypes.INTEGER,
    itemPrice: DataTypes.FLOAT,
    status: DataTypes.STRING(1000),
    customerId: DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'MainProductOrders',
  });
  return MainProductOrders;
};