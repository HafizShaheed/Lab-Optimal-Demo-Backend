'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
   // await queryInterface.addColumn('Connections', 'isRead', { type: Sequelize.BOOLEAN, defaultValue: false});
    await queryInterface.addColumn('Biomarkers', 'vitals', { type: Sequelize.BOOLEAN, defaultValue: false});
    await queryInterface.addColumn('Biomarkers', 'heartHealth', { type: Sequelize.BOOLEAN, defaultValue: false});
    await queryInterface.addColumn('Biomarkers', 'sleep', { type: Sequelize.BOOLEAN, defaultValue: false});
    await queryInterface.addColumn('Biomarkers', 'hormoneBalance', { type: Sequelize.BOOLEAN, defaultValue: false});
    await queryInterface.addColumn('Biomarkers', 'inflammation', { type: Sequelize.BOOLEAN, defaultValue: false});
    await queryInterface.addColumn('Biomarkers', 'metabolism', { type: Sequelize.BOOLEAN, defaultValue: false});
    await queryInterface.addColumn('Biomarkers', 'endurance', { type: Sequelize.BOOLEAN, defaultValue: false});
    await queryInterface.addColumn('Biomarkers', 'recovery', { type: Sequelize.BOOLEAN, defaultValue: false});
    await queryInterface.addColumn('Biomarkers', 'fitness', { type: Sequelize.BOOLEAN, defaultValue: false});
    await queryInterface.addColumn('Biomarkers', 'cognition', { type: Sequelize.BOOLEAN, defaultValue: false});
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('Biomarkers', 'vitals');
    await queryInterface.removeColumn('Biomarkers', 'heartHealth');
    await queryInterface.removeColumn('Biomarkers', 'sleep');
    await queryInterface.removeColumn('Biomarkers', 'hormoneBalance');
    await queryInterface.removeColumn('Biomarkers', 'inflammation');
    await queryInterface.removeColumn('Biomarkers', 'metabolism');
    await queryInterface.removeColumn('Biomarkers', 'endurance');
    await queryInterface.removeColumn('Biomarkers', 'recovery');
    await queryInterface.removeColumn('Biomarkers', 'fitness');
    await queryInterface.removeColumn('Biomarkers', 'cognition');
  }
};
