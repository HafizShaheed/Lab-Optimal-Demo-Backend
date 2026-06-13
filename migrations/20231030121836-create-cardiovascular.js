"use strict";
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("Cardiovasculars", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      RelativesWithDisease: {
        type: Sequelize.STRING(180),
      },
      RelativesMeasurment: {
        type: Sequelize.STRING(180),
      },
      Symptoms: {
        type: Sequelize.STRING(180),
      },
      AverageBP: {
        type: Sequelize.STRING(180),
      },
      Medications: {
        type: Sequelize.STRING(180),
      },
      Cholestrol: {
        type: Sequelize.STRING(180),
      },
      HeartSurgeries: {
        type: Sequelize.STRING(180),
      },
      ChronicDisease: {
        type: Sequelize.STRING(180),
      },
      Diet: {
        type: Sequelize.STRING(180),
      },
      Fasting: {
        type: Sequelize.STRING(180),
      },
      Workout: {
        type: Sequelize.STRING(180),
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
    await queryInterface.dropTable("Cardiovasculars");
  },
};
