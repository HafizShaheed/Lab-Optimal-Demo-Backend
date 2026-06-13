'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('CustomerRecommendations', 'schedularTime', {
      type: Sequelize.DATE,
      allowNull: true // Modify as per your requirement
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('CustomerRecommendations', 'schedularTime');
  }
};
