"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Add a new UUID column to BuildProducts
    await queryInterface.addColumn("BuildProducts", "uuid", {
      type: Sequelize.UUID,
      defaultValue: Sequelize.UUIDV4,
      allowNull: false,
      unique: true,
    });
  },

  down: async (queryInterface, Sequelize) => {
    // Remove the 'uuid' column
    await queryInterface.removeColumn("BuildProducts", "uuid");
  },
};
