"use strict";
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("Digestives", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      DescribesYouBest: {
        type: Sequelize.STRING(200),
      },
      DigestiveDistress: {
        type: Sequelize.STRING(200),
      },
      BowelMovements: {
        type: Sequelize.STRING(200),
      },
      Chemicals: {
        type: Sequelize.STRING(200),
      },
      Pets: {
        type: Sequelize.STRING(200),
      },
      TypeOfMeat: {
        type: Sequelize.STRING(200),
      },
      FoodCantEat: {
        type: Sequelize.STRING(200),
      },
      GastrointestinalDiseases: {
        type: Sequelize.STRING(200),
      },
      Medications: {
        type: Sequelize.STRING(200),
      },
      CompletedPercentage: {
        type: Sequelize.FLOAT,
      },
      customerId: {
        type: Sequelize.INTEGER,
        references: {
          model: "Customers", // Update with the actual table name for Customers
          key: "id",
        },
        allowNull: false, // Update based on your requirements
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
    await queryInterface.dropTable("Digestives");
  },
};
