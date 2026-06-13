"use strict";
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("Lifestyles", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      smoke: {
        type: Sequelize.STRING,
      },
      diet: {
        type: Sequelize.STRING,
      },
      alcohol: {
        type: Sequelize.STRING,
      },
      unitOfAlcohol: {
        type: Sequelize.STRING,
      },
      exercise: {
        type: Sequelize.STRING,
      },
      hoursOfSleep: {
        type: Sequelize.STRING,
      },
      underStress: {
        type: Sequelize.STRING,
      },
      standPerDay: {
        type: Sequelize.STRING,
      },
      stepsPerDay: {
        type: Sequelize.STRING,
      },
      BDM: {
        type: Sequelize.STRING(100),
      },
      BodyFat: {
        type: Sequelize.STRING(100),
      },
      lastBPcheck: {
        type: Sequelize.STRING,
      },
      lastBP: {
        type: Sequelize.STRING(100),
      },
      restingHeartRate: {
        type: Sequelize.STRING(100),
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
    await queryInterface.dropTable("Lifestyles");
  },
};
