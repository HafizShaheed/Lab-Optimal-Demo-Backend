'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.changeColumn('MainProducts', 'name', {
      type: Sequelize.TEXT('long'),
    });
    await queryInterface.changeColumn('MainProducts', 'shortDescription', {
      type: Sequelize.TEXT('long'),
    });
    await queryInterface.changeColumn('MainProducts', 'longDescription', {
      type: Sequelize.TEXT('long'),
    });
    await queryInterface.changeColumn('MainProducts', 'instructions', {
      type: Sequelize.TEXT('long'),
    });
    await queryInterface.changeColumn('MainProducts', 'primaryImagePath', {
      type: Sequelize.TEXT('long'),
    });
    await queryInterface.changeColumn('MainProducts', 'secondaryImagePath', {
      type: Sequelize.TEXT('long'),
    });
    await queryInterface.changeColumn('MainProducts', 'Question1', {
      type: Sequelize.TEXT('long'),
    });
    await queryInterface.changeColumn('MainProducts', 'Answer1', {
      type: Sequelize.TEXT('long'),
    });
    await queryInterface.changeColumn('MainProducts', 'Question2', {
      type: Sequelize.TEXT('long'),
    });
    await queryInterface.changeColumn('MainProducts', 'Answer2', {
      type: Sequelize.TEXT('long'),
    });
    await queryInterface.changeColumn('MainProducts', 'Question3', {
      type: Sequelize.TEXT('long'),
    });
    await queryInterface.changeColumn('MainProducts', 'Answer3', {
      type: Sequelize.TEXT('long'),
    });
    await queryInterface.changeColumn('MainProducts', 'questions', {
      type: Sequelize.TEXT('long'),
    });
    await queryInterface.changeColumn('MainProducts', 'answers', {
      type: Sequelize.TEXT('long'),
    });
  },

  async down(queryInterface, Sequelize) {
    // No need to define down method as it's not relevant to this specific migration.
  }
};
