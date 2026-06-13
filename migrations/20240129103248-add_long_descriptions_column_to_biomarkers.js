'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('Biomarkers', 'long_descriptions', {
      type: Sequelize.STRING(2000) // Adjust the length as per your requirement
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('Biomarkers', 'long_descriptions');
  }
};
