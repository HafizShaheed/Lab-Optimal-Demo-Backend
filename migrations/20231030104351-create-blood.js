"use strict";
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("Blood", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      Symptoms: {
        type: Sequelize.STRING(150),
      },
      Enlarged: {
        type: Sequelize.STRING(150),
      },
      Medications: {
        type: Sequelize.STRING(150),
      },
      SkinColor: {
        type: Sequelize.STRING(150),
      },
      Nails: {
        type: Sequelize.STRING(150),
      },
      StoolColor: {
        type: Sequelize.STRING(150),
      },
      BloodDisorder: {
        type: Sequelize.STRING(150),
      },
      BloodTransfusion: {
        type: Sequelize.STRING(150),
      },
      Pain: {
        type: Sequelize.STRING(150),
      },
      ExoticDisease: {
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
    await queryInterface.dropTable("Blood");
  },
};
