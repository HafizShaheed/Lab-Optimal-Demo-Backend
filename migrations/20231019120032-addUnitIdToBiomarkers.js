"use strict";

/** @type {import('sequelize-cli').Migration} */

module.exports = {
  up: async (queryInterface, Sequelize) => {
    /*  await queryInterface.addColumn("Biomarkers", "unitId", {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: {
        model: "Units",
        key: "id",
      },
      onUpdate: "CASCADE",
      onDelete: "CASCADE",
    });*/
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn("Biomarkers", "unitId");
  },
};
