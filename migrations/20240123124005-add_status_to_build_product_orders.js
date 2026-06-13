'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Add status column to BuildProductOrders
    await queryInterface.addColumn('BuildProductOrders', 'status', {
      type: Sequelize.ENUM('In Progress', 'Delivered'),
      defaultValue: 'In Progress',
    });

    // Add status column to MainProductOrders
    await queryInterface.addColumn('MainProductOrders', 'status', {
      type: Sequelize.ENUM('In Progress', 'Delivered'),
      defaultValue: 'In Progress',
    });
  },

  down: async (queryInterface, Sequelize) => {
    // Remove status column from BuildProductOrders
    await queryInterface.removeColumn('BuildProductOrders', 'status');

    // Remove status column from MainProductOrders
    await queryInterface.removeColumn('MainProductOrders', 'status');
  }
};
