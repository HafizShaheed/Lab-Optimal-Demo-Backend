"use strict";
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("Hormones", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      DescribeYouBest: {
        type: Sequelize.STRING(150),
      },
      Peculiarities: {
        type: Sequelize.STRING(150),
      },
      BloodPressure: {
        type: Sequelize.STRING(150),
      },
      HairProblems: {
        type: Sequelize.STRING(150),
      },
      Plaque: {
        type: Sequelize.STRING(150),
      },
      MetabolicMedications: {
        type: Sequelize.STRING(150),
      },
      TraceableRelatives: {
        type: Sequelize.STRING(150),
      },
      HormonalDisorders: {
        type: Sequelize.STRING(150),
      },
      SurgicalInterventions: {
        type: Sequelize.STRING(150),
      },
      Vitamins: {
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
    await queryInterface.dropTable("Hormones");
  },
};
