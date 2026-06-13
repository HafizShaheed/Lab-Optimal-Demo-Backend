// migrations/[timestamp]-create-test-panel-biomarkers.js

"use strict";
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable("TestPanelBiomarkers", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      testPanelId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: "TestPanels",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      biomarkerId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: "Biomarkers",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
      },
    });
  },
  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable("TestPanelBiomarkers");
  },
};
