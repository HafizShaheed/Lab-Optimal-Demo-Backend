"use strict";
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("Livers", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      Hepatitis: {
        type: Sequelize.STRING(150),
      },
      ChangeInBodilyWaste: {
        type: Sequelize.STRING(150),
      },
      Medications: {
        type: Sequelize.STRING(150),
      },
      GeneticConditions: {
        type: Sequelize.STRING(150),
      },
      FattyFoods: {
        type: Sequelize.STRING(150),
      },
      ToxicSubstance: {
        type: Sequelize.STRING(150),
      },
      Poisoning: {
        type: Sequelize.STRING(150),
      },
      Symptoms: {
        type: Sequelize.STRING(150),
      },
      AbdominalPain: {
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
    await queryInterface.dropTable("Livers");
  },
};
