'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('BuildProductResults', 'biomarkerName', { type: Sequelize.STRING(500) });
    await queryInterface.addColumn('MainProductResults', 'biomarkerName', { type: Sequelize.STRING(500) });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('BuildProductResults', 'biomarkerName');
    await queryInterface.removeColumn('MainProductResults', 'biomarkerName');
  }
};
