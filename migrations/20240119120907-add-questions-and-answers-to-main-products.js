'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('MainProducts', 'questions', {
      type: Sequelize.TEXT('LONG'),  // Adjust the data type as needed
      allowNull: true,  // Modify as needed
    });

    await queryInterface.addColumn('MainProducts', 'answers', {
      type: Sequelize.TEXT('LONG'),
      allowNull: true,  // Modify as needed
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('MainProducts', 'questions');
    await queryInterface.removeColumn('MainProducts', 'answers');
  }
};
