'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Adding the new column "count" to the BlogPosts table
    await queryInterface.addColumn('BlogPosts', 'count', { 
      type: Sequelize.INTEGER,
      allowNull: false,
      defaultValue: 0
    });
  },

  down: async (queryInterface, Sequelize) => {
    // Dropping the "count" column if the migration is rolled back
    await queryInterface.removeColumn('BlogPosts', 'count');
  }
};
