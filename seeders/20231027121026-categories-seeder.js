// In the generated seeder file (seeders/<timestamp>-categories-seeder.js)
"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Seed categories
    await queryInterface.bulkInsert("Categories", [
      { name: "Nutrition", createdAt: new Date(), updatedAt: new Date() },
      { name: "Performance", createdAt: new Date(), updatedAt: new Date() },
      { name: "Longivity", createdAt: new Date(), updatedAt: new Date() },
      { name: "Analysis", createdAt: new Date(), updatedAt: new Date() },
      {
        name: "Health & Wellness",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      // Add other categories
    ]);
  },

  down: async (queryInterface, Sequelize) => {
    // Remove seeded data
    await queryInterface.bulkDelete("Categories", null, {});
  },
};
