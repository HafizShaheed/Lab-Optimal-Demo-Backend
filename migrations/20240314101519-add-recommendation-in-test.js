'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('MainProductTest', 'TestRecommendation', {
      type: Sequelize.TEXT('LONG'),
      allowNull: true
    });
    await queryInterface.addColumn('BuildProductTests', 'TestRecommendation', {
      type: Sequelize.TEXT('LONG'),
      allowNull: true
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('MainProductTest', 'TestRecommendation')
    await queryInterface.removeColumn('BuildProductTests', 'TestRecommendation')
  }
};
