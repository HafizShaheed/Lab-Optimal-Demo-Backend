// create-main-product-orders.js

"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable("MainProductOrders", {
      orderId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: "Orders",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      mainProductId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: "MainProducts",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      // other attributes if needed
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable("MainProductOrders");
  },
};
