'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Add the socketId column to the users table
    await queryInterface.addColumn('users', 'socketId', {
      type: Sequelize.STRING,
      allowNull: true, // Modify this as per your requirements
    });
  },

  down: async (queryInterface, Sequelize) => {
    // Remove the socketId column from the users table if needed
    await queryInterface.removeColumn('users', 'socketId');
  }
};
