"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    return queryInterface.bulkInsert("Roles", [
      { role: "DOCTOR", createdAt: new Date(), updatedAt: new Date() },
    ]);
  },

  async down(queryInterface, Sequelize) {
    // Revert the inserted data
    return queryInterface.bulkDelete("Roles", null, {});
  },
};
