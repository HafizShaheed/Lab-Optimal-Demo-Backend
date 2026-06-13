'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('BuildProductTests', 'abnormal', { type: Sequelize.INTEGER, defaultValue: 0 });
    await queryInterface.addColumn('BuildProductTests', 'desirable', { type: Sequelize.INTEGER, defaultValue: 0 });
    await queryInterface.addColumn('MainProductTest', 'abnormal', { type: Sequelize.INTEGER, defaultValue: 0 });
    await queryInterface.addColumn('MainProductTest', 'desirable', { type: Sequelize.INTEGER, defaultValue: 0 });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('BuildProductTests', 'abnormal');
    await queryInterface.removeColumn('BuildProductTests', 'desirable');
    await queryInterface.removeColumn('MainProductTest', 'abnormal');
    await queryInterface.removeColumn('MainProductTest', 'desirable');
  }
};
