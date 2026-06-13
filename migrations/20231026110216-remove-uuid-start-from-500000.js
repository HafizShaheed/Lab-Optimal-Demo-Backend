"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Check if uuid column exists before trying to remove it
    const buildProductsTableInfo = await queryInterface.describeTable(
      "BuildProducts"
    );
    if (buildProductsTableInfo.uuid) {
      await queryInterface.removeColumn("BuildProducts", "uuid");
    }

    // Set the starting auto-increment value to 500,000 for MySQL
    await queryInterface.sequelize.query(
      "ALTER TABLE `BuildProducts` AUTO_INCREMENT = 5000000;"
    );
  },

  down: async (queryInterface, Sequelize) => {
    // Check if uuid column exists before trying to add it back
    const buildProductsTableInfo = await queryInterface.describeTable(
      "BuildProducts"
    );
    if (!buildProductsTableInfo.uuid) {
      await queryInterface.addColumn("BuildProducts", "uuid", {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        allowNull: false,
      });
    }
  },
};
