// migrations/YYYYMMDDHHMMSS-add-test-type-to-main-products.js
"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn("MainProducts", "testTypeId", {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: {
        model: "TestTypes",
        key: "id",
      },
      onUpdate: "CASCADE",
      onDelete: "CASCADE",
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn("MainProducts", "testTypeId");
  },
};
