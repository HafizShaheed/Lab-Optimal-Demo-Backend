"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    return queryInterface.bulkInsert("Links", [
      { name: "POPULAR TESTS", createdAt: new Date(), updatedAt: new Date() },
      {
        name: "YOU MAY ALSO BE INTERESTED IN",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      { name: "DEFAULT", createdAt: new Date(), updatedAt: new Date() },
    ]);
  },

  async down(queryInterface, Sequelize) {
    // Revert the inserted data
    return queryInterface.bulkDelete("Links", null, {});
  },
};
