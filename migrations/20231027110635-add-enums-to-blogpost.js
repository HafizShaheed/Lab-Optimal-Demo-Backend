"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.changeColumn("BlogPosts", "categories", {
      type: Sequelize.ENUM(
        "Nutrition",
        "Performance",
        "Longevity",
        "Analysis",
        "HealthWellness"
      ),
      allowNull: false,
    });

    await queryInterface.changeColumn("BlogPosts", "status", {
      type: Sequelize.ENUM("PUBLISH", "DRAFT"),
      allowNull: false,
    });
  },

  down: async (queryInterface, Sequelize) => {
    // If you need to revert the changes, you can add the necessary code here
  },
};
