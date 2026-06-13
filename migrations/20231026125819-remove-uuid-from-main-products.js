"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn("MainProducts", "uuid");
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn("MainProducts", "uuid", {
      type: Sequelize.UUID,
      defaultValue: Sequelize.UUIDV4,
      allowNull: false,
      unique: true,
    });
  },
};
