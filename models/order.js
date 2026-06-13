"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class Order extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    // Order model
    static associate(models) {
      Order.belongsToMany(models.MainProducts, {
        through: models.MainProductOrders,
        foreignKey: 'orderId',
        otherKey: 'mainProductId',
        as: 'mainProducts',
      });

      Order.belongsToMany(models.BuildProducts, {
        through: models.BuildProductOrders,
        foreignKey: 'orderId',
        otherKey: 'buildProductId',
        as: 'buildProducts',
      });

      Order.belongsTo(models.Customer, {
        foreignKey: 'customerId',
        as: 'customer',
      });

      Order.hasMany(models.MainProductResult, { foreignKey: 'orderId', as: 'mainProductResults' });
      Order.hasMany(models.orderLogs, { foreignKey: 'orderId', as: 'orderLogs' });
    }

  }
  Order.init(
    {
      invoiceNumber: {
        type: DataTypes.STRING(100),
         defaultValue: true
        },
      totalPrice: DataTypes.DECIMAL,
      status: {
        type: DataTypes.ENUM("IN PROGRESS", "COMPLETED", "CANCELLED"),
        allowNull: false,
      },
      practitionerView: {
        type: DataTypes.BOOLEAN,
        defaultValue: false, // You can set a default value if needed
      },
      specialInstructions: {
        type: DataTypes.STRING(700),
      },
    },
    {
      sequelize,
      modelName: "Order",
    }
  );
  return Order;
};