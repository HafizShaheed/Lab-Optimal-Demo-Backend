'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
   // await queryInterface.addColumn('Connections', 'isRead', { type: Sequelize.BOOLEAN, defaultValue: false});
    await queryInterface.addColumn('SuggestedTests', 'isRead', { type: Sequelize.BOOLEAN, defaultValue: false});
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('Connections', 'isRead');
    await queryInterface.removeColumn('SuggestedTests', 'isRead');
  }
};
