'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class orderLogs extends Model {
    static associate(models) {
      // Define association here
      orderLogs.belongsTo(models.Order, { foreignKey: 'orderId' , as: 'orderLogs'});
    }
  }
  
  orderLogs.init({
    activity: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'orderLogs',
  });
  
  return orderLogs;
};
