// migrations/[timestamp]-add-main-product-id-to-test-panels.js

"use strict";
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn("TestPanels", "mainProductId", {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: {
        model: "MainProducts",
        key: "id",
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
    });
  },
  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn("TestPanels", "mainProductId");
  },
};
