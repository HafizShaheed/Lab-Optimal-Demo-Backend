// create-build-product-orders.js

"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable("BuildProductOrders", {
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
      buildProductId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: "BuildProducts",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      // other attributes if needed
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable("BuildProductOrders");
  },
};
