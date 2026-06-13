// create-main-product-orders.js

"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn("MainProductOrders", "quantity", {
      type: Sequelize.INTEGER,
      defaultValue: 0, // You may need to adjust this based on your requirements
    });
    await queryInterface.addColumn("MainProductOrders", "itemPrice", {
      type: Sequelize.INTEGER,
      defaultValue: 0, // You may need to adjust this based on your requirements
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable("MainProductOrders");
  },
};
