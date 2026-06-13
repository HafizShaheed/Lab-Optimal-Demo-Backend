"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn("Customers", "imagePath", {
      type: Sequelize.STRING(500), // Adjust the length as needed
      allowNull: true, // Modify as needed based on your requirements
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn("Customers", "imagePath");
  },
};
