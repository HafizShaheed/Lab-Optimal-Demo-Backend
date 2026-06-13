'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class BuildProductOrders extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      BuildProductOrders.belongsTo(models.BuildProducts, {
        foreignKey: "buildProductId",
        as: "buildProduct",
      });

      BuildProductOrders.belongsTo(models.Customer, {
        foreignKey: "customerId",
        as: "customer",
      });
    }
  }
  BuildProductOrders.init({
    quantity: DataTypes.INTEGER,
    itemPrice: DataTypes.FLOAT,
    status: DataTypes.STRING(1000),
    customerId: DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'BuildProductOrders',
  });
  return BuildProductOrders;
};