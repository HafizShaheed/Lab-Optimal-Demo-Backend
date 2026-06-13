"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn("Practitioners", "status", {
      type: Sequelize.ENUM(
        "PENDING",
        "APPROVED",
        "DECLINED",
        "TRASH",
        "ACTIVE",
        "INACTIVE"
      ),
      defaultValue: "PENDING",
    });

    await queryInterface.addColumn("Practitioners", "isDeleted", {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn("Practitioners", "status");
    await queryInterface.removeColumn("Practitioners", "isDeleted");
  },
};
