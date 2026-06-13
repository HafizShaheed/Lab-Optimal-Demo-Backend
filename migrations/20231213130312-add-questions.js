'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('MainProducts', 'Question1', {
      type: Sequelize.STRING(1000),
      allowNull: true, // Adjust as needed
    });

    await queryInterface.addColumn('MainProducts', 'Answer1', {
      type: Sequelize.STRING(1000),
      allowNull: true,
    });

    await queryInterface.addColumn('MainProducts', 'Question2', {
      type: Sequelize.STRING(1000),
      allowNull: true,
    });

    await queryInterface.addColumn('MainProducts', 'Answer2', {
      type: Sequelize.STRING(1000),
      allowNull: true,
    });

    await queryInterface.addColumn('MainProducts', 'Question3', {
      type: Sequelize.STRING(1000),
      allowNull: true,
    });

    await queryInterface.addColumn('MainProducts', 'Answer3', {
      type: Sequelize.STRING(1000),
      allowNull: true,
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('MainProducts', 'Question1');
    await queryInterface.removeColumn('MainProducts', 'Answer1');
    await queryInterface.removeColumn('MainProducts', 'Question2');
    await queryInterface.removeColumn('MainProducts', 'Answer2');
    await queryInterface.removeColumn('MainProducts', 'Question3');
    await queryInterface.removeColumn('MainProducts', 'Answer3');
  },
};
