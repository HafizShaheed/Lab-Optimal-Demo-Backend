'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addConstraint('ProductCategories', {
      fields: ['name'],
      type: 'unique',
      name: 'unique_product_categories_name',
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeConstraint('ProductCategories', 'unique_product_categories_name');
  },
};
