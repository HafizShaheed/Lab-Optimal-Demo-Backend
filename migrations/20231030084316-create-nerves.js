"use strict";
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("Nerves", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      trauma: {
        type: Sequelize.STRING(150),
      },
      Symptoms: {
        type: Sequelize.STRING(150),
      },
      InfectiousDisease: {
        type: Sequelize.STRING(150),
      },
      GeneticDiseases: {
        type: Sequelize.STRING(150),
      },
      NeurodegenerativeDisease: {
        type: Sequelize.STRING(150),
      },
      SurgicalInterventions: {
        type: Sequelize.STRING(150),
      },
      PeripheralDisorders: {
        type: Sequelize.STRING(150),
      },
      Medications: {
        type: Sequelize.STRING(150),
      },
      ImpairedCirculations: {
        type: Sequelize.STRING(150),
      },
      BiteNails: {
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
    await queryInterface.dropTable("Nerves");
  },
};
