// migrations/YYYYMMDD-add-completePercentage-to-BasicInformation.js

"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn("BasicInformations", "completePercentage", {
      type: Sequelize.FLOAT,
      allowNull: true,
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn(
      "BasicInformations",
      "completePercentage"
    );
  },
};
