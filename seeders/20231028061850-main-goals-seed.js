"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.bulkInsert(
      "MainGoals",
      [
        {
          title: "Regularly track blood work and test results",
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          title: "Identify potential risks",
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          title: "Conveniently store reports",
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          title: "Help analyze and understand lab reports",
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          title: "Improve your health",
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          title: "Improve performance",
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ],
      {}
    );
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete("MainGoals", null, {});
  },
};
