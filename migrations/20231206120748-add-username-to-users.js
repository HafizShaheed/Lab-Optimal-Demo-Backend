"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn("Users", "username", {
      type: Sequelize.STRING(100),
      allowNull: false,
      unique: true, // If you want it to be a unique field
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn("Users", "username");
  },
};
