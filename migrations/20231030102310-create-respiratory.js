"use strict";
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("Respiratories", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      BreathingProblems: {
        type: Sequelize.STRING(150),
      },
      Symptoms: {
        type: Sequelize.STRING(150),
      },
      Working: {
        type: Sequelize.STRING(150),
      },
      SeasonalAllergies: {
        type: Sequelize.STRING(150),
      },
      CompletedPercentage: {
        type: Sequelize.FLOAT,
      },
      customerId: {
        type: Sequelize.INTEGER,
        references: {
          model: "Customers",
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
    await queryInterface.dropTable("Respiratories");
  },
};
