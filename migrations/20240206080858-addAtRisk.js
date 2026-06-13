'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('BuildProductTests', 'AtRisk', { type: Sequelize.INTEGER });
    await queryInterface.addColumn('MainProductTest', 'AtRisk', { type: Sequelize.INTEGER });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('BuildProducttests', 'AtRisk');
    await queryInterface.removeColumn('MainProducttest', 'AtRisk');
  }
};
