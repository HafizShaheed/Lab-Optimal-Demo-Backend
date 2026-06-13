'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('CustomerRecommendations', 'monday', {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
      allowNull: true
    });

    await queryInterface.addColumn('CustomerRecommendations', 'tuesday', {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
      allowNull: true
    });

    await queryInterface.addColumn('CustomerRecommendations', 'wednesday', {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
      allowNull: true
    });

    await queryInterface.addColumn('CustomerRecommendations', 'thursday', {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
      allowNull: true
    });

    await queryInterface.addColumn('CustomerRecommendations', 'friday', {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
      allowNull: true
    });

    await queryInterface.addColumn('CustomerRecommendations', 'saturday', {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
      allowNull: true
    });

    await queryInterface.addColumn('CustomerRecommendations', 'sunday', {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
      allowNull: true
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('CustomerRecommendations', 'monday');
    await queryInterface.removeColumn('CustomerRecommendations', 'tuesday');
    await queryInterface.removeColumn('CustomerRecommendations', 'wednesday');
    await queryInterface.removeColumn('CustomerRecommendations', 'thursday');
    await queryInterface.removeColumn('CustomerRecommendations', 'friday');
    await queryInterface.removeColumn('CustomerRecommendations', 'saturday');
    await queryInterface.removeColumn('CustomerRecommendations', 'sunday');
  }
};
