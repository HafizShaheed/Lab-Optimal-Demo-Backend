"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {

    // Remove the existing 'name' column
    await queryInterface.removeColumn("BuildProducts", "name");

    // Add a new 'name' column with the desired configuration
    await queryInterface.addColumn("BuildProducts", "name", {
      type: Sequelize.STRING(100),
      unique: false, // You may need to adjust this based on your requirements
      allowNull: false,
    });

    await queryInterface.addColumn("BuildProducts", "isDeleted", {
      type: Sequelize.BOOLEAN,
      defaultValue: false, // You may need to adjust this based on your requirements
    });
  },

  down: async (queryInterface, Sequelize) => {
    // Revert the changes made in the 'up' method

    // Remove the new 'name' column
    await queryInterface.removeColumn("BuildProducts", "name");

  //  Recreate the dropped 'name' column with its original type and constraints
    await queryInterface.addColumn("BuildProducts", "name", {
      type: Sequelize.STRING(100),
      unique: true,
      allowNull: false,
    });

    // Recreate the dropped unique constraints
    
  },
};
