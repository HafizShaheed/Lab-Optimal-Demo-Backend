"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Check if 'uuid' column exists before adding it
    const mainProductsTableInfo = await queryInterface.describeTable(
      "MainProducts"
    );

    if (!mainProductsTableInfo["uuid"]) {
      // Add a new UUID column to MainProducts
      await queryInterface.addColumn("MainProducts", "uuid", {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        allowNull: false,
        unique: true,
      });
    }
  },

  down: async (queryInterface, Sequelize) => {
    // Remove the 'uuid' column
    await queryInterface.removeColumn("MainProducts", "uuid");
  },
};
