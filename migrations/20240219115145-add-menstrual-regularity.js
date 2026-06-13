'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
   // await queryInterface.addColumn('Connections', 'isRead', { type: Sequelize.BOOLEAN, defaultValue: false});
    await queryInterface.addColumn('medicalhistories', 'mensturalRegularity', { type: Sequelize.BOOLEAN});
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('medicalhistories', 'mensturalRegularity');
  }
};
