"use strict";
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("MainProducts", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      name: {
        type: Sequelize.STRING(100),
      },
      regularPrice: {
        type: Sequelize.INTEGER,
      },
      salePrice: {
        type: Sequelize.INTEGER,
      },
      sku: {
        type: Sequelize.STRING,
      },
      testKit: {
        type: Sequelize.BOOLEAN,
      },
      estimatedDays: {
        type: Sequelize.INTEGER,
      },
      shortDescription: {
        type: Sequelize.STRING(500),
      },
      longDescription: {
        type: Sequelize.STRING(750),
      },
      instructions: {
        type: Sequelize.STRING(400),
      },
      primaryImagePath: {
        type: Sequelize.STRING(500),
      },
      secondaryImagePath: {
        type: Sequelize.STRING(500),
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
    await queryInterface.dropTable("MainProducts");
  },
};
