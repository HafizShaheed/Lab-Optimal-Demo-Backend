// migrations/YYYYMMDDHHMMSS-add-completed-percentage-to-lifestyle.js

"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn("Lifestyles", "completedPercentage", {
      type: Sequelize.FLOAT,
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn("Lifestyles", "completedPercentage");
  },
};
