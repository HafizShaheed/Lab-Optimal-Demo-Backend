// XXXXXXXXXXXXXX-add-otp-to-practitioner.js

"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn("Practitioners", "otp", {
      type: Sequelize.INTEGER, // Adjust the data type and length as needed
      allowNull: true, // or false, depending on your requirements
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn("Practitioners", "otp");
  },
};
