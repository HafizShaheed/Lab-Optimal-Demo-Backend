"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    return queryInterface.bulkInsert("ProductCategories", [
      { name: "SPORTS HORMONES", createdAt: new Date(), updatedAt: new Date() },
      {
        name: "MALE HORMONES",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      { name: "METAL TESTING", createdAt: new Date(), updatedAt: new Date() },
      { name: "STD CHECK", createdAt: new Date(), updatedAt: new Date() },

      { name: "FEMALE HORMONES", createdAt: new Date(), updatedAt: new Date() },
      { name: "ALL HEALTH TESTS", createdAt: new Date(), updatedAt: new Date() },
      { name: "OTHER TESTS", createdAt: new Date(), updatedAt: new Date() },
      { name: "THYROID", createdAt: new Date(), updatedAt: new Date() },
      { name: "SALIVA TESTS", createdAt: new Date(), updatedAt: new Date() },
      { name: "FODMAP CHECK", createdAt: new Date(), updatedAt: new Date() },
    ]);
  },

  async down(queryInterface, Sequelize) {
    // Revert the inserted data
    const linkNames = [
      "SPORTS HORMONES",
      "MALE HORMONES",
      "METAL TESTING",
      "STD CHECK",
      "FEMALE HORMONES",
      "ALL HEALTH TESTS",
      "OTHER TESTS",
      "THYROID",
      "SALIVA TESTS",
      "FODMAP CHECK",
    ];

    return queryInterface.bulkDelete("ProductCategories", { name: linkNames });
  },
};
