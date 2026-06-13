"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.changeColumn("Orders", "status", {
      type: Sequelize.ENUM("IN PROGRESS", "COMPLETED", "CANCELLED"),
      allowNull: false,
      defaultValue: "IN PROGRESS",
    });
  },

  down: async (queryInterface, Sequelize) => {
    // You can revert the changes here if needed
  },
};
