"use strict";
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("Urogenitals", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      Urination: {
        type: Sequelize.STRING(150),
      },
      Description: {
        type: Sequelize.STRING(150),
      },
      Symptoms: {
        type: Sequelize.STRING(150),
      },
      Pain: {
        type: Sequelize.STRING(150),
      },
      KidneyDisease: {
        type: Sequelize.STRING(150),
      },
      Medications: {
        type: Sequelize.STRING(150),
      },
      HereditaryKidneyDisease: {
        type: Sequelize.STRING(150),
      },
      QtyOfDrink: {
        type: Sequelize.STRING(150),
      },
      Injuries: {
        type: Sequelize.STRING(150),
      },
      STD: {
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
    await queryInterface.dropTable("Urogenitals");
  },
};
