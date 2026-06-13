'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('BuildProductOrders', 'customerId', { type: Sequelize.INTEGER});
    await queryInterface.addColumn('MainProductOrders', 'customerId', { type: Sequelize.INTEGER});
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('BuildProductOrders', 'customerId');
    await queryInterface.removeColumn('MainProductOrders', 'customerId');
  }
};
