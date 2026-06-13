'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('BuildProductResults', 'customerId', { type: Sequelize.INTEGER, defaultValue: 0 });
    await queryInterface.addColumn('MainProductResults', 'customerId', { type: Sequelize.INTEGER, defaultValue: 0 });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('BuildProductResults', 'customerId');
    await queryInterface.removeColumn('MainProductResults', 'customerId');
  }
};
