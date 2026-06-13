'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('BuildProductResults', 'BuildProductTestID', {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: {
        model: 'BuildProductTests', // Adjust if the actual table name is different
        key: 'id',
      },
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('BuildProductResults', 'BuildProductTestID');
  }
};
