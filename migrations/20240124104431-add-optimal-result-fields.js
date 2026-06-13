'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('BuildProductResults', 'optimalMinPerc', { type: Sequelize.FLOAT });
    await queryInterface.addColumn('BuildProductResults', 'optimalMaxPerc', { type: Sequelize.FLOAT });
    await queryInterface.addColumn('BuildProductResults', 'resultPerc', { type: Sequelize.FLOAT });
    await queryInterface.addColumn('MainProductResults', 'optimalMinPerc', { type: Sequelize.FLOAT });
    await queryInterface.addColumn('MainProductResults', 'optimalMaxPerc', { type: Sequelize.FLOAT });
    await queryInterface.addColumn('MainProductResults', 'resultPerc', { type: Sequelize.FLOAT });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('BuildProductResults', 'optimalMinPerc');
    await queryInterface.removeColumn('BuildProductResults', 'optimalMaxPerc');
    await queryInterface.removeColumn('BuildProductResults', 'resultPerc');
    await queryInterface.removeColumn('MainProductResults', 'optimalMinPerc');
    await queryInterface.removeColumn('MainProductResults', 'optimalMaxPerc');
    await queryInterface.removeColumn('MainProductResults', 'resultPerc');
  }
};
