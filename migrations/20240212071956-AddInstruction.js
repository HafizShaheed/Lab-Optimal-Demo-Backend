'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('BuildProductTests', 'Instructions', { type: Sequelize.TEXT('long') });
    await queryInterface.addColumn('MainProductTest', 'Instructions', { type: Sequelize.TEXT('long') });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('BuildProducttests', 'Instructions');
    await queryInterface.removeColumn('MainProducttest', 'Instructions');
  }
};
