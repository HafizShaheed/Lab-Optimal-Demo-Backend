'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
   // await queryInterface.addColumn('Connections', 'isRead', { type: Sequelize.BOOLEAN, defaultValue: false});
    await queryInterface.addColumn('BuildProductResults', 'status', { type: Sequelize.STRING});
    await queryInterface.addColumn('MainProductResults', 'status', { type: Sequelize.STRING});
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('BuildProductResults', 'status');
    await queryInterface.removeColumn('MainProductResults', 'status');
  }
};
