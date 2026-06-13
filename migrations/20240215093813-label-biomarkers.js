'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
   // await queryInterface.addColumn('Connections', 'isRead', { type: Sequelize.BOOLEAN, defaultValue: false});
    await queryInterface.addColumn('Biomarkers', 'healthScore', { type: Sequelize.BOOLEAN, defaultValue: false});
    await queryInterface.addColumn('Biomarkers', 'heartScore', { type: Sequelize.BOOLEAN, defaultValue: false});
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('Biomarkers', 'healthScore');
    await queryInterface.removeColumn('Biomarkers', 'heartScore');
  }
};
