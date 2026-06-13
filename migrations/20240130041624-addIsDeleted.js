"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {

    //Remove the existing 'name' column
    await queryInterface.removeColumn("Customers", "email");

    // Add a new 'name' column with the desired configuration
    await queryInterface.addColumn("Customers", "email", {
      type: Sequelize.STRING(100),
      unique: false, // You may need to adjust this based on your requirements
      allowNull: false,
    });

    await queryInterface.addColumn("Customers", "isDeleted", {
      type: Sequelize.BOOLEAN,
      defaultValue: false, // You may need to adjust this based on your requirements
    });
    await queryInterface.removeColumn("Practitioners", "email");

    // Add a new 'name' column with the desired configuration
    await queryInterface.addColumn("Practitioners", "email", {
      type: Sequelize.STRING(100),
      unique: false, // You may need to adjust this based on your requirements
      allowNull: false,
    });

  },

  down: async (queryInterface, Sequelize) => {
   // Remove the existing 'name' column
   await queryInterface.removeColumn("Customers", "email");

   // Add a new 'name' column with the desired configuration
   await queryInterface.addColumn("Customers", "email", {
     type: Sequelize.STRING(100),
     unique: true, // You may need to adjust this based on your requirements
     allowNull: false,
   });

   await queryInterface.remove("Customers", "isDeleted");
   await queryInterface.removeColumn("Practitioners", "email");

   // Add a new 'name' column with the desired configuration
   await queryInterface.addColumn("Practitioners", "email", {
     type: Sequelize.STRING(100),
     unique: true, // You may need to adjust this based on your requirements
     allowNull: false,
   });

   await queryInterface.removeColumn("Practitioners", "isDeleted", {
     type: Sequelize.BOOLEAN,
     defaultValue: false, // You may need to adjust this based on your requirements
   });
  },
};
