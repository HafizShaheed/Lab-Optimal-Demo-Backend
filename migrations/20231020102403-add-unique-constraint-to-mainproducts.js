"use strict";
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Add a unique constraint to the 'name' column in the 'MainProducts' table
    await queryInterface.addConstraint("MainProducts", {
      fields: ["name"],
      type: "unique",
      name: "unique_mainproduct_name",
    });
  },

  async down(queryInterface, Sequelize) {
    // Remove the unique constraint from the 'name' column in the 'MainProducts' table
    await queryInterface.removeConstraint(
      "MainProducts",
      "unique_mainproduct_name"
    );
  },
};
