'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // Remove the existing ENUM column 'status'
    await queryInterface.removeColumn('BuildProductOrders', 'status');
    await queryInterface.removeColumn('MainProductOrders', 'status');

    // Add a new column 'status' as string
    await queryInterface.addColumn('BuildProductOrders', 'status', {
      type: Sequelize.STRING,
      defaultValue: 'PENDING', // Set default value if needed
      allowNull: false, // Adjust allowNull as needed
    });
    await queryInterface.addColumn('MainProductOrders', 'status', {
      type: Sequelize.STRING,
      defaultValue: 'PENDING', // Set default value if needed
      allowNull: false, // Adjust allowNull as needed
    });
  },

  async down(queryInterface, Sequelize) {
    // Remove the newly added 'status' column as string
    await queryInterface.removeColumn('BuildProductOrders', 'status');
    await queryInterface.removeColumn('MainProductOrders', 'status');

    // Add back the 'status' column as ENUM
    await queryInterface.addColumn('BuildProductOrders', 'status', {
      type: Sequelize.ENUM('In Progress', 'Delivered'),
      defaultValue: 'In Progress', // Set default value if needed
      allowNull: false, // Adjust allowNull as needed
    });
    await queryInterface.addColumn('MainProductOrders', 'status', {
      type: Sequelize.ENUM('In Progress', 'Delivered'),
      defaultValue: 'In Progress', // Set default value if needed
      allowNull: false, // Adjust allowNull as needed
    });
  }
};
