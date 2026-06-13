"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn("Customers", "receiveNotifications", {
      type: Sequelize.BOOLEAN,
      defaultValue: true, // Set the default value based on your requirements
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn("Customers", "receiveNotifications");
  },
};
