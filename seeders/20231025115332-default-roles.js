"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    return queryInterface.bulkInsert("Roles", [
      { role: "ADMIN", createdAt: new Date(), updatedAt: new Date() },
      { role: "PRACTITIONER", createdAt: new Date(), updatedAt: new Date() },
      { role: "CUSTOMER", createdAt: new Date(), updatedAt: new Date() },
      { role: "SECONDARY ADMIN", createdAt: new Date(), updatedAt: new Date() },
      { role: "EDITOR", createdAt: new Date(), updatedAt: new Date() },
    ]);
  },

  async down(queryInterface, Sequelize) {
    // Revert the inserted data
    return queryInterface.bulkDelete("Roles", null, {});
  },
};
