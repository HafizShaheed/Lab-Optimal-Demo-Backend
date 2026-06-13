"use strict";
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("BiomarkerBuildProduct", {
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
      buildProductId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: "BuildProducts",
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
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("BiomarkerBuildProduct");
  },
};
