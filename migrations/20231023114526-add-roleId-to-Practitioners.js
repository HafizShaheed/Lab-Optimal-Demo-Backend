"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn("Practitioners", "roleId", {
      type: Sequelize.INTEGER,
      references: {
        model: "Roles",
        key: "id",
      },
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn("Practitioners", "roleId");
  },
};
