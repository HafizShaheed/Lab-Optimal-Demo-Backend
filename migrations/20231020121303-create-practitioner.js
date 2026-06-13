"use strict";
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("Practitioners", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      firstName: {
        type: Sequelize.STRING(100),
      },
      lastName: {
        type: Sequelize.STRING(100),
      },
      password: {
        type: Sequelize.STRING(250),
      },
      ahrpa: {
        type: Sequelize.STRING(50),
      },
      clinicalName: {
        type: Sequelize.STRING(150),
      },
      email: {
        type: Sequelize.STRING(100),
        unique: true,
      },
      emergencyNumber: {
        type: Sequelize.STRING(50),
      },
      postalAddress1: {
        type: Sequelize.STRING(200),
      },
      postalAddress2: {
        type: Sequelize.STRING(200),
      },
      state: {
        type: Sequelize.STRING(100),
      },
      city: {
        type: Sequelize.STRING(100),
      },
      zip: {
        type: Sequelize.INTEGER,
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
    await queryInterface.dropTable("Practitioners");
  },
};
